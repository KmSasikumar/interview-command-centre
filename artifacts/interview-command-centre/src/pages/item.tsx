import { useLocation, useParams } from "wouter";
import { Shell, BackBar } from "@/lib/ui";
import { ItemDetailContent } from "@/components/item-detail-panel";

export default function ItemDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, navigate] = useLocation();

  return (
    <Shell>
      <BackBar title="Item detail" />
      <ItemDetailContent id={id} onDeleted={() => navigate("/")} />
    </Shell>
  );
}
