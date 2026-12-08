export default function CarCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#DDE2EA] dark:border-[#273142] bg-white dark:bg-[#151B24] animate-pulse">
      <div className="aspect-[4/3] w-full bg-[#EBEEF3] dark:bg-[#1E2633]" />
      <div className="p-4 sm:p-5 space-y-4">
        <div className="space-y-2">
          <div className="h-3 w-24 rounded bg-[#EBEEF3] dark:bg-[#1E2633]" />
          <div className="h-5 w-3/4 rounded bg-[#EBEEF3] dark:bg-[#1E2633]" />
        </div>
        <div className="h-10 w-full rounded-xl bg-[#EBEEF3] dark:bg-[#1E2633]" />
        <div className="flex items-center justify-between pt-3 border-t border-[#DDE2EA] dark:border-[#273142]">
          <div className="space-y-1.5">
            <div className="h-2.5 w-10 rounded bg-[#EBEEF3] dark:bg-[#1E2633]" />
            <div className="h-5 w-28 rounded bg-[#EBEEF3] dark:bg-[#1E2633]" />
          </div>
          <div className="h-9 w-28 rounded-xl bg-[#EBEEF3] dark:bg-[#1E2633]" />
        </div>
      </div>
    </div>
  );
}
