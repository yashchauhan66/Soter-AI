import { redirect } from 'next/navigation';

export default function ChromeExtensionRedirectPage() {
  redirect('/extensions/browser');
}
