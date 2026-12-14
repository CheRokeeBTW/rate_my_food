"use client"

import FoodCard from "./FoodCard"
import FoodImg from '../../../public/FoodImg.jpeg';
import SecondFoodImg from '../../../public/Siritho_iPhone_Food-2.jpg'
import Rating from "./RatingBar";
import { useRouter } from "next/navigation";
import { getFeed, markPostViewed } from "@/app/services/posts.service";
import { useState, useEffect } from "react";
import { createRating } from "@/app/services/rating.service";
import { useTokenStore } from "@/stores/auth.stores";
import { Check } from "lucide-react";
import { Post } from "@/app/helper/types";
import { FeedProps } from "@/app/helper/types";
import { CreateRatingT } from "@/app/helper/types";
import { getUserProfile } from "@/app/services/user.service";

const PREFETCH_THRESHOLD = 2;

export function Feed({ onRequireAuth } : FeedProps){
    const [posts, setPosts] = useState<Post[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [isFetching, setIsFetching] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const currentPost = posts[currentIndex];
    const token = useTokenStore(state => state.accessToken);
    const isInitialized = useTokenStore(state => state.isInitialized);

    console.log(token, "TOKEN");

    console.log(currentPost);

    useEffect(() => {
        if(!isInitialized) return;

        loadInitialFeed();
    }, [isInitialized]);

    const loadInitialFeed = async () => {
        try {
            setIsFetching(true);

            const data = await getFeed();

            setPosts(data.items);
            setNextCursor(data.nextCursor);
        } catch (err) {
            console.error("Failed to load feed:", err);
        } finally {
            setIsFetching(false);
            setIsLoading(false);
        }
    };

    const loadMorePosts = async () => {
        if (!nextCursor || isFetching) {
            return [];
        }

        try {
            setIsFetching(true);

            const data = await getFeed(nextCursor);

            setPosts(prev => [
                ...prev,
                ...data.items,
            ]);

            setNextCursor(data.nextCursor);

            return data.items;
        } catch (err) {
            console.error("Failed to load more posts:", err);
            return [];
        } finally {
            setIsFetching(false);
        }
    };
    
    const handleNext = async () => {
        if (!currentPost) {
            return;
        };

        try {
            await markPostViewed(currentPost.id);

            const nextIndex = currentIndex + 1;

            if (nextIndex < posts.length) {
                setCurrentIndex(nextIndex);

                const postsRemaining =
                    posts.length - nextIndex - 1;

                if (
                    postsRemaining <= PREFETCH_THRESHOLD &&
                    nextCursor
                ) {
                    loadMorePosts();
                }

                return;
            }

            await loadMorePosts();

            setCurrentIndex(nextIndex);
        } catch (error) {
            console.error("Failed to move to next post:", error);
        }
    };

    const handlePrevious = () => {
        if (currentIndex === 0) {
            return;
        }

        setCurrentIndex(prev => prev - 1);
    };

    const handleRate = async (value: number) => {
        if(!currentPost){
            return
        };

        try{
            await createRating({ value, postId: currentPost.id });
        }
        catch (error) {
            console.error(error);
        }

        await handleNext();
    };

    console.log(posts, "POSTS");
    console.log(currentPost, "CURRENT POST");

    if(!isInitialized || isLoading) return(
        <div className="flex justify-center items-center h-screen">
            <div className="w-8 h-8 border-4 border-gray-300 border-t-white rounded-full animate-spin"></div>
        </div>
    );

    if (!currentPost) {
        return (
          <div className={`flex min-h-[min(680px,calc(100svh-118px))] w-full max-w-[900px] flex-col items-center justify-center rounded-[26px] border border-white/10 bg-[#1a1b17]/95 px-6 py-16 text-center transition-all duration-150`}>
            <div className="mb-7 grid size-16 place-items-center rounded-full border border-[#ff795c]/20 bg-[#ff6542]/10 text-[#ff795c]">
              <Check className="size-7" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff795c]">Every last crumb</p>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">You’re all caught up.</h1>
            <p role="status" className="mt-5 max-w-xs text-sm leading-6 text-white/50">Come back later to see new delicious posts.</p>
          </div>
        );
    }

return (
  <div className="flex min-h-[calc(100svh-80px)] w-full items-center justify-center px-4 py-6">
    <FoodCard
      post={currentPost}
      onSwipeLeft={handleNext}
      handleNext={handleNext}
      handlePrevious={handlePrevious}
      canGoPrevious={currentIndex > 0}
      ratingSlot={
        <Rating
          postId={currentPost.id}
          onRate={handleRate}
          onRequireAuth={onRequireAuth}
        />
      }
    />
  </div>
);
}