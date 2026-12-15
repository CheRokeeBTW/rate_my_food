"use client";

import { useState, useEffect, useTransition, useRef } from "react";
import { getUserProfile, updateUsername } from "@/app/services/user.service";
import Image from "next/image";
import { Post } from "../helper/types";
import { getUsernameError } from "../helper/errorHandler";
import UserAvatar from "@/components/avatar/Avatar";
import AvatarCropModal from "@/components/avatar/AvatarCropModal";
import { Pencil, Camera, ArrowLeft, Grid3X3, Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTokenStore } from "@/stores/auth.stores";
import ProfileView from "@/components/profile/ProfileView";

interface UserProfile {
  id: string;
  username: string;
  avatarUrl: string | null;
  posts: Post[];
}

export default function Profile() {
  const user = useTokenStore((state) => state.user);
  const isInitialized = useTokenStore((state) => state.isInitialized);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log(user?.id, "USERID")
    if (!isInitialized) return;

    if (!user?.id) {
      setIsLoading(false);
      return;
    }

    const fetchProfile = async () => {
      setIsLoading(true);

      try {
        const data = await getUserProfile(user.id);
        setProfile(data);
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user?.id, isInitialized]);

    if (!isInitialized || isLoading) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#11120f]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-white/20 border-t-[#ff6542]" />
        </div>
      )
    };

  if (!profile) {
    return <p className="text-white">Profile not found.</p>;
  };

  return (
    <ProfileView
      profile = {profile}
      isOwnProfile = {true}
    />
  );
}