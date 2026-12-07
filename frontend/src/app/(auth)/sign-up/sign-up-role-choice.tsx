import { useRouter } from "next/navigation";

export function SignUpRoleChoice({ onChooseSeeker }: { onChooseSeeker: () => void }) {
  const router = useRouter();

  return (
    <div className="grid gap-3">
      <button
        className="rounded-xl border border-border p-5 text-left hover:border-accent"
        onClick={onChooseSeeker}
      >
        <strong className="text-xl">Job Seeker</strong>
        <span className="mt-2 block text-secondary">
          Find trusted opportunities across Nigeria.
        </span>
      </button>
      <button
        className="rounded-xl border border-border p-5 text-left hover:border-accent"
        onClick={() => router.push("/employer")}
      >
        <strong className="text-xl">Employer</strong>
        <span className="mt-2 block text-secondary">The employer experience is coming soon.</span>
      </button>
    </div>
  );
}
