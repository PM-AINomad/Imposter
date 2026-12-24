import ImposterApp from "@/components/imposter-app";
import { ServiceWorker } from "@/components/service-worker";

export default function Home() {
  return (
    <>
      <ServiceWorker />
      <ImposterApp />
    </>
  );
}
