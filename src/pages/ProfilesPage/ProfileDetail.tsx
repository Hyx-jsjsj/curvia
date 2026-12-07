import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { useApp } from "@/context/useApp";
import { toast } from "sonner";
import type { IProfile } from "@/data/types";

interface ProfileDetailProps {
  profile: IProfile;
  onClose: () => void;
}

export default function ProfileDetail({ profile, onClose }: ProfileDetailProps) {
  const { account } = useApp();

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{profile.name}的头型档案</DialogTitle>
          <DialogDescription>由{account?.name}账号管理</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">姓名或昵称</p>
              <p className="mt-1 font-medium">{profile.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">头围</p>
              <p className="mt-1 font-medium">{profile.headCircumference}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-lg border border-border p-4">
            <Image src={profile.photo} alt={profile.name} className="size-20 rounded-lg object-cover" />
            <div>
              <p className="font-medium">头型资料</p>
              <p className="mt-1 text-sm text-muted-foreground">
                头型照片：{profile.photosCount > 0 ? `${profile.photosCount} 张已保存` : "待上传"}
              </p>
              <p className="text-sm text-muted-foreground">
                头型扫描：{profile.scan === "saved" ? "已保存" : "待上传"}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">上传资料</p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => toast.info("查看照片（示例资料）")}>
                查看照片
              </Button>
              {profile.scan === "pending" && (
                <Button variant="outline" onClick={() => toast.success("已选择扫描文件（示例）")}>
                  上传扫描文件
                </Button>
              )}
            </div>
          </div>

          <Button onClick={() => { toast.success("档案已保存"); onClose(); }}>保存档案</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
