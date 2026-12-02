"use client";
import { AppDispatch, RootState } from "@/store";
import Image from "next/image";
import unknownImage from "../../../../public/img/unknow.webp";
import { Button } from "@/components/ui/button";
import { FaExchangeAlt } from "react-icons/fa";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import UpdateUserForm from "./components/forms/update-user";
import { useEffect, useMemo, useRef, useState } from "react";
import { IResponseUserDto } from "@/modules/user/user.dto";
import { useDispatch, useSelector } from "react-redux";
import { setProfile } from "@/store/user/userSlice";
import { useRouter } from "next/navigation";
import { navigateTo } from "@/lib/utils/navigate.utils";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { FaArrowRight } from "react-icons/fa6";
import { ApiResponse } from "@/types/api.types";
import { Toaster } from "@/components/shared/toast";
import DeleteAccountCard from "@/app/user/_components/delete-account-card";

const MAX_AVATAR_SIZE_MB = 2;
const AVATAR_ALLOWED_TYPES = ["image/jpeg", "image/webp"];

const ProfileContent = ({
  data,
}: {
  data: IResponseUserDto | ApiResponse<IResponseUserDto, unknown>;
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.user);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const clearAvatarSelection = () => {
    setAvatarFile(null);
    setAvatarPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    e.target.value = "";
    if (!file) return;

    if (!AVATAR_ALLOWED_TYPES.includes(file.type)) {
      console.log("Invalid avatar type:", file.type);
      Toaster({
        title: "Không thể đổi ảnh",
        description: "Chỉ chấp nhận ảnh .jpg, .jpeg hoặc .webp",
        type: "error",
        cancel: {
          label: "OK",
          onClick: () => {},
        },
      });
      return;
    }

    if (file.size / (1024 * 1024) > MAX_AVATAR_SIZE_MB) {
      console.log("Avatar too large:", file.size);
      Toaster({
        title: "Không thể đổi ảnh",
        description: `Ảnh tối đa ${MAX_AVATAR_SIZE_MB}MB`,
        type: "error",
        cancel: {
          label: "OK",
          onClick: () => {},
        },
      });
      return;
    }

    setAvatarPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setAvatarFile(file);
  };

  useEffect(() => {
    if (data && "userProfile" in data) {
      const serializableProfile = {
        ...data,
        userProfile: {
          ...data.userProfile,
          dateOfBirth: data.userProfile.dateOfBirth,
        },
      };

      dispatch(setProfile(serializableProfile));
    }
    console.log("Data at profile content:", data);
  }, [data, dispatch]);

  const avatar = useMemo(() => {
    if (avatarPreview) return avatarPreview;
    if (profile?.userProfile?.avatar) return profile.userProfile.avatar;
    return unknownImage.src;
  }, [profile, avatarPreview]);

  const availableData = useMemo(() => {
    if (data && !("errors" in data)) {
      return data;
    } else return null;
  }, [data]);

  const router = useRouter();

  if (!availableData) {
    return (
      <div className={"w-full h-full flex justify-center items-center"}>
        Tải dữ liệu thất bại.
      </div>
    );
  }

  const displayName =
    "userProfile" in availableData
      ? availableData.fullName || availableData.userProfile.fullName
      : "";
  const email = "email" in availableData ? availableData.email : "";
  const groupCount =
    availableData && "groups" in availableData ? availableData.groups : 0;
  const inviteCount =
    availableData && "invites" in availableData ? availableData.invites : 0;

  return (
    <div
      className={
        "w-full h-full flex flex-col gap-6 py-5 md:p-5 lg:px-20 lg:py-10"
      }
    >
      <header
        className={
          "flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
        }
      >
        <div className={"flex flex-col gap-2"}>
          <Badge variant={"primary"} className={"w-fit"}>
            Tài khoản
          </Badge>
          <h1 className={"text-2xl font-semibold tracking-tight"}>
            Hồ sơ cá nhân
          </h1>
          <p className={"text-sm text-muted-foreground"}>
            Quản lý thông tin cá nhân, bảo mật và lời mời của bạn.
          </p>
        </div>
        <Button
          variant={"outline"}
          onClick={() =>
            navigateTo({
              router: router,
              url: "/user",
            })
          }
        >
          <FaArrowRight />
          Mời thành viên
        </Button>
      </header>

      <div className={"grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]"}>
        <aside className={"flex flex-col gap-6"}>
          <Card>
            <CardContent className={"items-center text-center"}>
              <div className={"relative h-40 w-40 shrink-0"}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={"outline"}
                      size={"icon-sm"}
                      className={
                        "absolute top-0 right-0 z-10 hover:cursor-pointer border hover:shadow-md active:scale-[0.98]"
                      }
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FaExchangeAlt />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Đổi ảnh</TooltipContent>
                </Tooltip>
                <input
                  ref={fileInputRef}
                  type={"file"}
                  accept={".jpg,.jpeg,.webp,image/jpeg,image/webp"}
                  className={"hidden"}
                  onChange={handleAvatarChange}
                />
                <Image
                  src={avatar}
                  sizes={"(max-width: 768px) 40vw, 160px"}
                  fill
                  alt={"avatar"}
                  className={"rounded-lg border object-cover shadow"}
                />
              </div>
              <div className={"flex flex-col gap-1"}>
                <p className={"font-semibold"}>{displayName}</p>
                <p className={"text-sm text-muted-foreground"}>{email}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Khu vực nguy hiểm</CardTitle>
              <CardDescription>
                Các thao tác dưới đây không thể hoàn tác.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DeleteAccountCard />
            </CardContent>
          </Card>
        </aside>

        <div className={"flex flex-col gap-6"}>
          <Card>
            <CardHeader>
              <CardTitle>Tóm tắt hoạt động</CardTitle>
              <CardDescription>
                Tổng quan nhanh về nhóm và lời mời của bạn.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className={"grid gap-4 sm:grid-cols-3"}>
                <div className={"flex flex-col gap-1"}>
                  <span className={"text-sm text-muted-foreground"}>
                    Số nhóm hiện có
                  </span>
                  <span className={"text-xl font-semibold"}>{groupCount}</span>
                  <Button
                    variant={"link"}
                    size={"sm"}
                    className={
                      "w-fit px-0 hover:cursor-pointer text-sm sm:text-base"
                    }
                    onClick={() =>
                      navigateTo({
                        router: router,
                        url: "/user/groups",
                      })
                    }
                  >
                    Xem chi tiết
                  </Button>
                </div>
                <div className={"flex flex-col gap-1"}>
                  <span className={"text-sm text-muted-foreground"}>
                    Số lời mời hiện có
                  </span>
                  <span className={"text-xl font-semibold"}>{inviteCount}</span>
                </div>
                <div className={"flex flex-col gap-1"}>
                  <span className={"text-sm text-muted-foreground"}>
                    Số cuộc trò chuyện hiện có
                  </span>
                  <span className={"text-sm text-muted-foreground"}>
                    (in progress)
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue={"info"}>
            <TabsList>
              <TabsTrigger value={"info"}>Thông tin chung</TabsTrigger>
              <TabsTrigger value={"security"}>Bảo mật</TabsTrigger>
              <TabsTrigger value={"invites"}>Lời mời</TabsTrigger>
            </TabsList>

            <TabsContent value={"info"} forceMount>
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin chung</CardTitle>
                  <CardDescription>
                    Cập nhật ảnh đại diện và thông tin cá nhân của bạn.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <UpdateUserForm
                    className={"w-full bg-background"}
                    data={availableData}
                    avatar={avatarFile}
                    onAvatarCleared={clearAvatarSelection}
                  />
                  <Separator />
                  <div className={"flex flex-col gap-1"}>
                    <p className={"font-semibold"}>Dung lượng lưu trữ</p>
                    <p className={"text-sm text-muted-foreground"}>
                      Thông tin dung lượng sẽ được cập nhật sau.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value={"security"}>
              <Card>
                <CardHeader>
                  <CardTitle>Bảo mật</CardTitle>
                  <CardDescription>
                    Quản lý thông tin đăng nhập và trạng thái tài khoản.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    className={
                      "flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
                    }
                  >
                    <p className={"text-sm"}>Xem thêm về thông tin đăng nhập</p>
                    <Button
                      variant={"outline"}
                      className={
                        "w-fit border hover:shadow-md active:scale-[0.98]"
                      }
                      onClick={() =>
                        navigateTo({
                          router: router,
                          url: "/user/secure",
                        })
                      }
                    >
                      <FaArrowRight />
                    </Button>
                  </div>
                  <Separator />
                  <div
                    className={
                      "flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
                    }
                  >
                    <p className={"text-sm"}>Xóa tài khoản:</p>
                    <Button
                      variant={"destructive"}
                      className={
                        "w-fit border border-destructive/20 hover:shadow-md active:scale-[0.98]"
                      }
                      onClick={() =>
                        navigateTo({
                          router: router,
                          url: "/user/secure",
                        })
                      }
                    >
                      <FaArrowRight />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value={"invites"}>
              <Card>
                <CardHeader>
                  <CardTitle>Lời mời</CardTitle>
                  <CardDescription>
                    Theo dõi và quản lý lời mời tham gia nhóm của bạn.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    className={
                      "flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
                    }
                  >
                    <div className={"flex flex-col gap-1"}>
                      <span className={"text-sm text-muted-foreground"}>
                        Số lời mời hiện có
                      </span>
                      <span className={"text-xl font-semibold"}>
                        {inviteCount}
                      </span>
                    </div>
                    <Button
                      variant={"outline"}
                      className={"w-fit"}
                      onClick={() =>
                        navigateTo({
                          router: router,
                          url: "/user",
                        })
                      }
                    >
                      <FaArrowRight />
                      Quản lý lời mời
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default ProfileContent;
