import { SignUpForm } from '@/components/auth/sign-up-form';

export default function SignUpPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-slate-100 mb-8">
          რეგისტრაცია
        </h1>
        <SignUpForm />
      </div>
    </div>
  );
}
