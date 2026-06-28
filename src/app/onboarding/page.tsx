import { redirect } from 'next/navigation';

// Tutor-only marketplace. New signups land here from /signup and from the
// auth callback. Redirect straight to the tutor onboarding form so the user
// never sees a role-choice step.
export default function OnboardingSelectionPage(): never {
  redirect('/onboarding/tutor');
}
