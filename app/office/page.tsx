import type { Metadata } from "next";
import OfficeExperience from "@/components/office/OfficeExperience";

export const metadata: Metadata = {
  title: "Văn phòng 3D",
  description:
    "Ghé thăm góc làm việc của Tuấn trong không gian 3D. Xoay căn phòng, thay đổi ánh sáng và khám phá những câu chuyện phía sau từng đồ vật.",
};

export default function OfficePage() {
  return <OfficeExperience />;
}
