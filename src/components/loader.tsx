import { LoaderPinwheel } from "lucide-react";

export default function Loader() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <LoaderPinwheel className="animate-spin opacity-60" />
    </div>
  );
}
