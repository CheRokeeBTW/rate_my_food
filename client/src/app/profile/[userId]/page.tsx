"use client";

import { getUserProfile } from "@/app/services/user.service";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Post } from "@/app/helper/types";
import { useTokenStore } from "@/stores/auth.stores";
import ProfileView from "@/components/profile/ProfileView";

interface UserProfile {
  id: string;
  username: string;
  avatarUrl: string | null;
  posts: Post[];
};

export default function UserProfilePage() {
    const params = useParams<{ userId: string }>();
    const userId = params.userId;
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const currentUser = useTokenStore((state) => state.user);

    useEffect(() => {
        const fetchProfile = async() => {
            try{
                setIsLoading(true);
                const data = await getUserProfile(userId);
                setProfile(data)
            } catch(error){
                console.error("Failed to fetch profile:", error);
            } finally{
                setIsLoading(false);
            }
        }
        
        if(userId) fetchProfile();
    }, [userId]);

    if (isLoading) {
        return (
        <div className="flex min-h-screen items-center justify-center bg-[#11120f]">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-white/20 border-t-[#ff6542]" />
        </div>
        );
  }

    if (!profile) {
        return <p className="text-white">Profile not found.</p>;
    }

    return(
        <ProfileView
            profile={profile}
            isOwnProfile={userId === currentUser?.id}
        />
    )
}