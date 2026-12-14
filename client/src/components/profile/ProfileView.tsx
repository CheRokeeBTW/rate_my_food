"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Pencil,
  Camera,
  ArrowLeft,
  Grid3X3,
  Check,
  X,
} from "lucide-react";

import { updateUsername } from "@/app/services/user.service";
import { getUsernameError } from "@/app/helper/errorHandler";
import type { Post } from "@/app/helper/types";
import UserAvatar from "@/components/avatar/Avatar";
import AvatarCropModal from "@/components/avatar/AvatarCropModal";

interface UserProfile {
  id: string;
  username: string;
  avatarUrl: string | null;
  posts: Post[];
}

interface ProfileViewProps {
  profile: UserProfile;
  isOwnProfile: boolean;
}

export default function ProfileView({
  profile,
  isOwnProfile,
}: ProfileViewProps) {
  const router = useRouter();

  const [posts, setPosts] = useState<Post[]>(profile.posts);
  const [username, setUsername] = useState(profile.username);
  const [avatar, setAvatar] = useState<string | null>(profile.avatarUrl);

  const [newUsername, setNewUsername] = useState("");
  const [isChangingName, setIsChangingName] = useState(false);
  const [isUsernameLoading, startTransition] = useTransition();
  const [usernameError, setUsernameError] = useState<string | null>(null);

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPosts(profile.posts);
    setUsername(profile.username);
    setAvatar(profile.avatarUrl);

    setIsChangingName(false);
    setAvatarFile(null);
    setUsernameError(null);
    setAvatarError(null);
  }, [profile]);

  const postsWithRating = posts
    .map((post) => post.averageRating)
    .filter((rating): rating is number => rating !== null);

  const total = postsWithRating.reduce(
    (sum, rating) => sum + rating,
    0,
  );

  const average =
    postsWithRating.length > 0
      ? total / postsWithRating.length
      : 0;

  const handleAvatarFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAvatarError("Choose a JPG, PNG, or WEBP image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setAvatarError("Image must be smaller than 10 MB.");
      return;
    }

    setAvatarError(null);
    setAvatarFile(file);
  };

  const openUpdateUsername = () => {
    if (!isOwnProfile) return;

    setNewUsername(username);
    setUsernameError(null);
    setIsChangingName(true);
  };

  const closeUpdateUsername = () => {
    setUsernameError(null);
    setIsChangingName(false);
  };

  const handleUpdateUsername = () => {
    if (!isOwnProfile || !newUsername.trim()) return;

    startTransition(async () => {
      try {
        await updateUsername(newUsername.trim());

        setUsername(newUsername.trim());
        setIsChangingName(false);
      } catch (err) {
        err instanceof Error
          ? setUsernameError(getUsernameError(err.message))
          : setUsernameError(
              "Failed to update username. Please try again",
            );
      }
    });
  };

  return (
    <main className="profile-page relative min-h-[100svh] bg-[#11120f] text-[#f7f3ea]">
      <header className="relative z-30 flex h-[72px] items-center justify-between border-b border-white/10 px-5 sm:px-8">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-bold text-white/65 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white hover:cursor-pointer"
        >
          <ArrowLeft size={14} />
          Back to feed
        </button>
      </header>

      <div className="pointer-events-none fixed inset-0 profile-glow" />
      <div className="pointer-events-none fixed inset-0 noise" />

      <section className="relative z-10 mx-auto max-w-[1120px] px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">

          <div className="group relative">
            {isOwnProfile && (
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleAvatarFileChange}
              />
            )}

            {isOwnProfile ? (
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="avatar-editor relative size-28 overflow-hidden rounded-full border border-white/15 bg-[#c79775] shadow-[0_20px_55px_rgba(0,0,0,.35)] sm:size-32"
                aria-label="Update profile photo"
              >
                <UserAvatar
                  username={username}
                  avatarUrl={avatar}
                  size="100%"
                  className="h-full w-full"
                />

                <span className="absolute inset-0 grid place-items-center bg-black/55 opacity-0 transition group-hover:opacity-100">
                  <span className="flex flex-col items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em]">
                    <Camera size={20} />
                    Change
                  </span>
                </span>
              </button>
            ) : (
              <div className="relative size-28 overflow-hidden rounded-full border border-white/15 bg-[#c79775] shadow-[0_20px_55px_rgba(0,0,0,.35)] sm:size-32">
                <UserAvatar
                  username={username}
                  avatarUrl={avatar}
                  size="100%"
                  className="h-full w-full"
                />
              </div>
            )}
          </div>

          {isOwnProfile && (
            <>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">
                Click photo to update
              </p>

              {avatarError && (
                <p role="alert" className="mt-2 text-sm text-red-400">
                  {avatarError}
                </p>
              )}
            </>
          )}

          <div className="mt-7 w-full">
            <div className="profile-name-row grid min-h-[56px] w-full grid-cols-[1fr_auto_1fr] items-center gap-2">
              {isOwnProfile && isChangingName ? (
                <>
                  <div aria-hidden="true" className="w-30" />

                  <label htmlFor="profile-name" className="sr-only">
                    Your name
                  </label>

                  <input
                    id="profile-name"
                    autoFocus
                    value={newUsername}
                    maxLength={30}
                    onChange={(e) => setNewUsername(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleUpdateUsername();
                      if (e.key === "Escape") closeUpdateUsername();
                    }}
                    className="flex flex-1 profile-name-input w-full min-w-0 bg-transparent text-center font-display text-[2.5rem] leading-none font-semibold tracking-[-0.045em] text-[#ff795c] outline-none transition placeholder:text-white/30 sm:text-[3.4rem]"
                    aria-describedby="name-hint"
                  />

                  <div
                    className="ml-8 flex items-center gap-2"
                    aria-label="Name editing actions"
                  >
                    <button
                      type="button"
                      onClick={handleUpdateUsername}
                      disabled={
                        isUsernameLoading || !newUsername.trim()
                      }
                      className="grid size-10 place-items-center rounded-full bg-[#ff6542] text-white transition hover:bg-[#ff795c] disabled:cursor-not-allowed disabled:opacity-35"
                      aria-label="Save name"
                    >
                      <Check size={20} />
                    </button>

                    <button
                      type="button"
                      onClick={closeUpdateUsername}
                      className="grid size-10 place-items-center rounded-full border border-white/15 text-white/55 transition hover:border-white/30 hover:bg-white/[0.06] hover:text-white"
                      aria-label="Cancel name change"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </>
              ) : isOwnProfile ? (
                <button
                  type="button"
                  onClick={openUpdateUsername}
                  className="group relative col-span-3 mx-auto block max-w-full"
                >
                  <h1 className="break-words font-display text-[2.5rem] leading-none font-semibold tracking-[-0.045em] text-[#f7f3ea] transition group-hover:text-[#ff795c] sm:text-[3.4rem]">
                    {username}
                  </h1>

                  <span className="absolute -right-8 top-1/2 -translate-y-1/2 opacity-0 transition group-hover:opacity-100">
                    <Pencil size={16} className="text-white/50" />
                  </span>
                </button>
              ) : (
                <h1 className="col-span-3 break-words font-display text-[2.5rem] leading-none font-semibold tracking-[-0.045em] text-[#f7f3ea] sm:text-[3.4rem]">
                  {username}
                </h1>
              )}
            </div>

            {usernameError && (
              <p role="alert" className="mt-3 text-center text-sm text-red-400">
                {usernameError}
              </p>
            )}

            {isOwnProfile && (
              <p id="name-hint" className="mt-3 text-xs text-white/35">
                {isChangingName
                  ? "Press Enter to save"
                  : "Click your name to edit it"}
              </p>
            )}
          </div>

          <p className="mt-4 text-sm font-medium text-white/50">
            @{username.toLowerCase().replace(/\s+/g, ".")}
          </p>

          {/* Statistics */}
          <div className="mt-8 flex items-stretch overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045]">
            <div className="min-w-32 px-8 py-4">
              <p className="font-display text-2xl font-semibold">
                {posts.length}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.15em] text-white/35">
                Posts
              </p>
            </div>

            <div className="my-4 w-px bg-white/10" />

            <div className="min-w-32 px-8 py-4">
              <p className="font-display text-2xl font-semibold text-[#ff795c]">
                {average.toFixed(1)}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.15em] text-white/35">
                Avg. rating
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 flex items-end justify-between border-b border-white/10 pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff795c]">
              {isOwnProfile ? "Your collection" : `${username}'s collection`}
            </p>

            <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em]">
              Posts shared
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-white/40">
            <Grid3X3 size={14} />
            {posts.length} posts
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {posts.map((post) => (
            <div
              key={post.id}
              className="profile-card group overflow-hidden rounded-[22px] border border-white/10 bg-[#1a1b17] text-left transition hover:-translate-y-1 hover:border-white/20 hover:cursor-pointer"
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={post.imageUrl}
                  alt={post.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />

                <div className="absolute bottom-4 left-4 right-4">
                  <p className="line-clamp-2 font-display text-xl font-semibold leading-tight">
                    {post.title}
                  </p>
                </div>

                {post.averageRating !== null && (
                  <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1.5 font-display text-sm font-semibold text-[#ff795c] backdrop-blur">
                    {post.averageRating.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {posts.length === 0 && (
          <div className="mt-20 text-center text-white/40">
            <p className="text-lg">No posts shared yet</p>
            <p className="mt-2 text-sm">This collection is empty</p>
          </div>
        )}
      </section>

      {isOwnProfile && avatarFile && (
        <AvatarCropModal
          file={avatarFile}
          onClose={() => setAvatarFile(null)}
          onUploaded={(url) => {
            setAvatar(url);
            setAvatarFile(null);
          }}
        />
      )}
    </main>
  )
}