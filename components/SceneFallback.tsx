export default function SceneFallback() {
  return <img className="scene-preview" src={`${import.meta.env.BASE_URL}tree-preview.webp`} alt="" />;
}
