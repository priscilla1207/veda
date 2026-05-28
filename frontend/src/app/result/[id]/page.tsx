import ResultClient from "./ResultClient";

export default function ResultPage({ params }: { params: { id: string } }) {
  return <ResultClient id={params.id} />;
}
