import { SignInForm } from '@/components/auth/sign-in-form';

export default function SignInPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-slate-100 mb-8">
          შესვლა
        </h1>
        <SignInForm />
      </div>
    </div>
  );
}
