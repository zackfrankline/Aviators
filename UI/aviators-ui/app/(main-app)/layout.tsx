import TopBar from "@/components/layout/TopBar";

export default function HomeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {/* Top Navigation */}
      <TopBar />
      {children}
    </>
  );
}
