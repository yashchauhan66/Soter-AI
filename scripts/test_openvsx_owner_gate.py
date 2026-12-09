import unittest

import openvsx_owner_gate as gate


class OwnerGateTests(unittest.TestCase):
    context = {
        "CHANNEL": "stable", "GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REF": "refs/heads/main",
        "GITHUB_REPOSITORY": "yashchauhan66/Soter-AI", "GITHUB_REPOSITORY_ID": "1269000705",
        "GITHUB_REPOSITORY_OWNER_ID": "194934009", "GITHUB_ACTOR_ID": "194934009",
        "SOLO_TRIGGERING_ACTOR": "yashchauhan66", "GITHUB_RUN_ATTEMPT": "1", "GITHUB_RUN_ID": "123",
        "STABLE_VERSION": "1.3.1", "STABLE_SHA256": "969682b4c9d9292e016452ecbfc1fa3c672eaf9c885505fd6142505ec5698467",
    }
    rule = {"type": "required_reviewers", "prevent_self_review": False,
            "reviewers": [{"type": "User", "reviewer": {"id": 194934009}}]}
    environment = {"id": 100, "name": "openvsx", "protection_rules": [rule],
                   "deployment_branch_policy": {"protected_branches": False, "custom_branch_policies": True}}
    branches = {"total_count": 1, "branch_policies": [{"name": "main", "type": "branch"}]}

    def test_fresh_owner_dispatch_only(self):
        phrase = gate.approval_comment(self.context)
        self.assertIn(self.context['STABLE_SHA256'], phrase)
        self.assertNotEqual(phrase, gate.approval_comment(self.context | {"GITHUB_RUN_ID": "124"}))
        for field, value in (("CHANNEL", "pre-release"), ("GITHUB_REPOSITORY", "fork/Soter-AI"),
                             ("GITHUB_REPOSITORY_ID", "1"), ("GITHUB_REPOSITORY_OWNER_ID", "1"),
                             ("GITHUB_ACTOR_ID", "1"), ("SOLO_TRIGGERING_ACTOR", "other"),
                             ("GITHUB_EVENT_NAME", "push"), ("GITHUB_REF", "refs/tags/main"),
                             ("GITHUB_RUN_ATTEMPT", "2"), ("GITHUB_RUN_ID", "123\n"),
                             ("STABLE_VERSION", "1.2.1"), ("STABLE_SHA256", "0" * 64)):
            with self.subTest(field=field), self.assertRaises(ValueError):
                gate.approval_comment(self.context | {field: value})

    def test_exact_owner_reviewer_and_main_only(self):
        self.assertEqual(gate.environment_id(self.environment, self.branches), 100)
        for change in ({"protection_rules": []}, {"name": "other"}, {"id": None}, {"deployment_branch_policy": None},
                       {"protection_rules": [self.rule | {"prevent_self_review": True}]},
                       {"protection_rules": [self.rule | {"reviewers": []}]},
                       {"protection_rules": [self.rule | {"reviewers": [{"type": "Team", "reviewer": {"id": 194934009}}]}]},
                       {"protection_rules": [self.rule | {"reviewers": self.rule['reviewers'] * 2}]},
                       {"protection_rules": [self.rule | {"reviewers": [{"type": "User", "reviewer": {"id": 2}}]}]}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                gate.environment_id(self.environment | change, self.branches)
        for branches in ({"total_count": 2}, {"branch_policies": [{"name": "main", "type": "tag"}]},
                         {"branch_policies": [{"name": "*", "type": "branch"}]}):
            with self.subTest(branches=branches), self.assertRaises(ValueError):
                gate.environment_id(self.environment, self.branches | branches)

    def test_no_upload_without_exact_human_approval_on_this_run(self):
        comment = gate.approval_comment(self.context)
        review = {"state": "approved", "user": {"id": 194934009, "type": "User"}, "comment": comment,
                  "environments": [{"id": 100, "name": "openvsx"}]}
        gate.require_approval([review], 100, comment)
        for records in ([], [review, review], [review | {"state": "rejected"}], [review | {"comment": ""}],
                        [review | {"comment": gate.approval_comment(self.context | {"GITHUB_RUN_ID": "124"})}],
                        [review | {"user": {"id": 8, "type": "User"}}], [review | {"user": {"id": 194934009, "type": "Bot"}}],
                        [review | {"environments": [{"id": 101, "name": "openvsx"}]}],
                        [review | {"environments": [{"id": 100, "name": "other"}]}]):
            with self.subTest(records=records), self.assertRaises(ValueError):
                gate.require_approval(records, 100, comment)


if __name__ == "__main__":
    unittest.main()
