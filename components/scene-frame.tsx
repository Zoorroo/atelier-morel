import { renderScene, type Scene } from "@/lib/scene";

export function SceneFrame({
  scene,
  uid,
  label,
  className,
}: {
  scene: Scene;
  uid: string;
  label?: string;
  className?: string;
}) {
  const svg = renderScene(scene, uid);
  if (label) {
    return (
      <div
        role="img"
        aria-label={label}
        className={`frame overflow-hidden ${className ?? ""}`}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }
  return (
    <div aria-hidden="true" className={`frame overflow-hidden ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: svg }} />
  );
}
