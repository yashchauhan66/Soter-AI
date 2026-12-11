"""Read-only GitHub checks for the optional single-owner Open VSX release."""

import argparse
import json
import os
import re
import subprocess


REPOSITORY = "yashchauhan66/Soter-AI"
OWNER_ID = 194934009
STABLE_SHA256 = "969682b4c9d9292e016452ecbfc1fa3c672eaf9c885505fd6142505ec5698467"


def approval_comment(context):
    required = {
        "CHANNEL": "stable", "STABLE_VERSION": "1.3.1", "STABLE_SHA256": STABLE_SHA256,
        "GITHUB_REPOSITORY": REPOSITORY, "GITHUB_REPOSITORY_ID": "1269000705",
        "GITHUB_REPOSITORY_OWNER_ID": str(OWNER_ID), "GITHUB_ACTOR_ID": str(OWNER_ID),
        "SOLO_TRIGGERING_ACTOR": REPOSITORY.split("/")[0], "GITHUB_RUN_ATTEMPT": "1",
        "GITHUB_EVENT_NAME": "workflow_dispatch", "GITHUB_REF": "refs/heads/main",
    }
    run_id = context.get("GITHUB_RUN_ID", "")
    if any(context.get(name) != value for name, value in required.items()) or not re.fullmatch(r"[1-9][0-9]*", run_id):
        raise ValueError("Solo approval requires a fresh owner dispatch of the pinned stable 1.3.1 on main")
    return f"I accept QA and authorize Open VSX 1.3.1 {STABLE_SHA256} run {run_id}"


def environment_id(environment, branches):
    identifier = environment.get("id")
    rules = [rule for rule in environment.get("protection_rules", []) if rule.get("type") == "required_reviewers"]
    if (environment.get("name") != "openvsx" or type(identifier) is not int or identifier <= 0
            or len(rules) != 1 or rules[0].get("prevent_self_review") is not False):
        raise ValueError("Keep a required owner review and allow the owner to approve their own deployment")
    reviewers = [(entry.get("type"), entry.get("reviewer", {}).get("id")) for entry in rules[0].get("reviewers", [])]
    if reviewers != [("User", OWNER_ID)]:
        raise ValueError("The repository owner must be the sole required openvsx reviewer")
    policy = environment.get("deployment_branch_policy")
    names = [(entry.get("type"), entry.get("name")) for entry in branches.get("branch_policies", [])]
    if (not isinstance(policy, dict) or policy.get("custom_branch_policies") is not True
            or policy.get("protected_branches") is not False or branches.get("total_count") != 1
            or names != [("branch", "main")]):
        raise ValueError("Restrict openvsx deployments to the exact main branch, without tag rules")
    return identifier


def require_approval(records, identifier, expected_comment):
    matching = [record for record in records if any(entry.get("id") == identifier and entry.get("name") == "openvsx"
                                                    for entry in record.get("environments", []))]
    if len(matching) == 1:
        review = matching[0]
        user = review.get("user") or {}
        if (review.get("state") == "approved" and user.get("type") == "User" and user.get("id") == OWNER_ID
                and review.get("comment") == expected_comment):
            return
    raise ValueError("No matching personal owner approval for this run and VSIX. Do not upload; use a fresh run.")


def github_read(endpoint):
    result = subprocess.run(["gh", "api", "--method", "GET", f"repos/{REPOSITORY}/{endpoint}"],
                            stdout=subprocess.PIPE, text=True, check=True, timeout=30)
    return json.loads(result.stdout)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("phase", choices=("policy", "approved"))
    phase = parser.parse_args().phase
    try:
        comment = approval_comment(os.environ)
        identifier = environment_id(github_read("environments/openvsx"),
                                    github_read("environments/openvsx/deployment-branch-policies?per_page=100"))
        if phase == "approved":
            require_approval(github_read(f"actions/runs/{os.environ['GITHUB_RUN_ID']}/approvals"), identifier, comment)
            print("Confirmed the owner's recorded environment approval for this run and VSIX.")
        else:
            print("\n### Single-owner review\n")
            print("No second reviewer is needed. A verify-only run never uploads. On a publish run, personally review the QA evidence for minimum host, native workflows, populated-vault upgrade and interrupted restart. Confirm your authority for the Open VSX `soterai` namespace, the tested Windows x64 scope and your release acceptance.")
            print("Only if all are true: select **Review deployments > openvsx**, paste this exact comment, then **Approve and deploy**. Otherwise reject or leave pending.\n")
            print(f"`{comment}`")
    except (OSError, ValueError, TypeError, AttributeError, subprocess.SubprocessError) as error:
        parser.exit(1, f"Open VSX owner gate failed: {error}\n")


if __name__ == "__main__":
    main()
