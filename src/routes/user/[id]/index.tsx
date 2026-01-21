// Public User Profile Page - View other users' profiles
import { component$, Resource, useSignal, useVisibleTask$, $ } from '@builder.io/qwik';
import { routeLoader$ } from '@builder.io/qwik-city';
import { getUser, getReadingList, getFollowers, getFollowing } from '~/lib/db';
import { IconUser, IconBook, IconUsers } from '~/components/Icons';

export const useUserData = routeLoader$(async ({ params }) => {
    try {
        const user = await getUser(params.id);
        const readingList = await getReadingList(params.id);
        const followers = await getFollowers(params.id);
        const following = await getFollowing(params.id);

        return {
            user,
            readingList,
            followers: followers.length,
            following: following.length,
        };
    } catch (error) {
        console.error('Error loading user profile:', error);
        return null;
    }
});

export default component$(() => {
    const userData = useUserData();
    const isFollowing = useSignal(false);
    const currentUserId = useSignal<string | null>(null);

    // eslint-disable-next-line qwik/no-use-visible-task
    useVisibleTask$(() => {
        const stored = localStorage.getItem('tsukino_user');
        if (stored) {
            try {
                const user = JSON.parse(stored);
                currentUserId.value = user.id;
            } catch {
                // ignore invalid json
            }
        }
    });

    const handleFollow = $(async () => {
        if (!currentUserId.value) return;

        const data = userData.value;
        if (!data?.user) return;

        const method = isFollowing.value ? 'DELETE' : 'POST';
        const url = isFollowing.value
            ? `/api/user/${data.user.id}/follows?followerId=${currentUserId.value}`
            : `/api/user/${data.user.id}/follows`;

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: method === 'POST' ? JSON.stringify({ followerId: currentUserId.value }) : undefined,
        });

        if (response.ok) {
            isFollowing.value = !isFollowing.value;
        }
    });

    return (
        <div class="container-page py-8">
            <Resource
                value={userData}
                onPending={() => (
                    <div class="flex justify-center py-20">
                        <div class="spinner" />
                    </div>
                )}
                onResolved={(data) => {
                    if (!data?.user) {
                        return (
                            <div class="text-center py-20">
                                <IconUser class="w-16 h-16 text-text-muted mx-auto mb-4" />
                                <h2 class="text-xl font-semibold text-text mb-2">User Not Found</h2>
                                <p class="text-text-muted">This user profile doesn't exist.</p>
                            </div>
                        );
                    }

                    return (
                        <>
                            {/* Profile Header */}
                            <div class="card p-8 mb-8">
                                <div class="flex flex-col sm:flex-row items-center gap-6">
                                    {/* Avatar */}
                                    <div class="w-24 h-24 rounded-full bg-accent/20 flex items-center justify-center overflow-hidden">
                                        {data.user.avatar ? (
                                            <img
                                                src={data.user.avatar as string}
                                                alt={data.user.username as string}
                                                class="w-full h-full object-cover"
                                                width={96}
                                                height={96}
                                            />
                                        ) : (
                                            <IconUser class="w-12 h-12 text-accent" />
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div class="flex-1 text-center sm:text-left">
                                        <h1 class="text-2xl font-bold text-text mb-2">
                                            {data.user.username as string}
                                        </h1>
                                        <div class="flex flex-wrap justify-center sm:justify-start gap-4 text-text-muted text-sm">
                                            <span class="flex items-center gap-1">
                                                <IconUsers class="w-4 h-4" />
                                                {data.followers.toString()} followers
                                            </span>
                                            <span class="flex items-center gap-1">
                                                <IconUsers class="w-4 h-4" />
                                                {data.following.toString()} following
                                            </span>
                                            <span class="flex items-center gap-1">
                                                <IconBook class="w-4 h-4" />
                                                {data.readingList.length.toString()} in library
                                            </span>
                                        </div>
                                    </div>

                                    {/* Follow Button */}
                                    {currentUserId.value && currentUserId.value !== data.user.id && (
                                        <button
                                            class={`px-6 py-2 rounded-lg font-medium transition-colors ${isFollowing.value
                                                ? 'bg-bg-elevated text-text-muted hover:bg-red-500/20 hover:text-red-400'
                                                : 'bg-accent text-white hover:bg-accent-hover'
                                                }`}
                                            onClick$={handleFollow}
                                        >
                                            {isFollowing.value ? 'Unfollow' : 'Follow'}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Reading List Preview */}
                            <section>
                                <h2 class="title-section flex items-center gap-3 mb-6">
                                    <IconBook class="w-6 h-6 text-accent" />
                                    Library
                                </h2>

                                {data.readingList.length === 0 ? (
                                    <div class="card p-8 text-center">
                                        <p class="text-text-muted">No manga in library yet.</p>
                                    </div>
                                ) : (
                                    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                        {data.readingList.slice(0, 12).map((item: any) => (
                                            <a
                                                key={item.manga_id}
                                                href={`/manga/${item.manga_id}`}
                                                class="card card-hover p-2"
                                            >
                                                <div class="aspect-[3/4] rounded-lg overflow-hidden bg-bg-secondary mb-2">
                                                    {item.manga_cover ? (
                                                        <img
                                                            src={`/api/proxy?url=${encodeURIComponent(item.manga_cover)}`}
                                                            alt={item.manga_title}
                                                            class="w-full h-full object-cover"
                                                            loading="lazy"
                                                            width={150}
                                                            height={200}
                                                        />
                                                    ) : (
                                                        <div class="w-full h-full flex items-center justify-center">
                                                            <IconBook class="w-8 h-8 text-text-muted" />
                                                        </div>
                                                    )}
                                                </div>
                                                <h3 class="text-sm font-medium text-text line-clamp-2">
                                                    {item.manga_title}
                                                </h3>
                                                <span class="text-xs text-text-muted capitalize">
                                                    {item.list_type}
                                                </span>
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </>
                    );
                }}
            />
        </div>
    );
});
