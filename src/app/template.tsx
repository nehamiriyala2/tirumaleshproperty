/** Re-mounts on every navigation, so each page fades in and its heading animations replay. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
