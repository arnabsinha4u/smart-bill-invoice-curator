import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({ children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3.75 10.5 12 4l8.25 6.5" />
      <path d="M6.75 9.75v9h10.5v-9" />
      <path d="M10.25 18.75v-5.25h3.5v5.25" />
    </BaseIcon>
  );
}

export function ReceiptIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7.5 4.75h9v14.5l-2.25-1.5-2.25 1.5-2.25-1.5-2.25 1.5z" />
      <path d="M9.5 9h5" />
      <path d="M9.5 12h5" />
      <path d="M9.5 15h3.25" />
    </BaseIcon>
  );
}

export function CameraIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4.5 8.25h3l1.25-2h6.5l1.25 2h3v9.5H4.5z" />
      <circle cx="12" cy="13" r="3.25" />
    </BaseIcon>
  );
}

export function CheckSheetIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7.25 4.75h9.5v14.5h-9.5z" />
      <path d="M9.5 9h5" />
      <path d="m9.5 13 1.5 1.5 3-3" />
    </BaseIcon>
  );
}

export function ArchiveIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4.75 7.25h14.5v3H4.75z" />
      <path d="M6.75 10.25h10.5v8.5H6.75z" />
      <path d="M10 13.5h4" />
    </BaseIcon>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="11" cy="11" r="5.25" />
      <path d="m15 15 4 4" />
    </BaseIcon>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="8.25" r="3" />
      <path d="M5.5 18.5c1.2-2.75 3.3-4.25 6.5-4.25s5.3 1.5 6.5 4.25" />
    </BaseIcon>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 4.25c2.2 1.6 4.75 2.4 7 2.5v4.5c0 4.25-2.8 6.9-7 8.5-4.2-1.6-7-4.25-7-8.5v-4.5c2.25-.1 4.8-.9 7-2.5Z" />
      <path d="m9.5 12.25 1.75 1.75 3.5-3.5" />
    </BaseIcon>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="6.25" y="10.25" width="11.5" height="8.5" rx="1.75" />
      <path d="M8.5 10.25V8.5a3.5 3.5 0 0 1 7 0v1.75" />
    </BaseIcon>
  );
}

export function UploadIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 16.75V7.5" />
      <path d="m8.5 11 3.5-3.5 3.5 3.5" />
      <path d="M5.25 18.75h13.5" />
    </BaseIcon>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 7.25v9.25" />
      <path d="m15.5 13  -3.5 3.5L8.5 13" />
      <path d="M5.25 18.75h13.5" />
    </BaseIcon>
  );
}
