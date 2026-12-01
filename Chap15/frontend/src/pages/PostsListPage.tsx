import { useCallback, useEffect, useState } from "react";
import { useAppSelector } from "../store/hooks.js";
import { getPosts, deletePost } from "../api/endpoints.js";
import type { Post } from "../api/types.js";

const PAGE_SIZE = 10;

function PostsListPage() {
  const currentUser = useAppSelector((state) => state.auth.user);

  const [posts, setPosts] = useState<Post[]>([]);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch a page. When append is true the new page is added (cursor pagination
  // "load more"); otherwise it replaces the current list.
  const loadPage = useCallback(async (cursor?: number, append = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const page = await getPosts(cursor, PAGE_SIZE);
      setPosts((prev) => (append ? [...prev, ...page.data] : page.data));
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load posts");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial fetch on mount. loadPage updates state only after the awaited
    // request resolves, so this is the intended data-loading pattern.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPage();
  }, [loadPage]);

  const handleDelete = async (id: number) => {
    try {
      await deletePost(id);
      setPosts((prev) => prev.filter((post) => post.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete post");
    }
  };

  return (
    <section>
      <h1>Posts</h1>
      {error && <p role="alert">{error}</p>}
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            <h2>{post.title}</h2>
            <p>{post.content}</p>
            {currentUser?.id === post.authorId && (
              <button type="button" onClick={() => handleDelete(post.id)}>
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
      {nextCursor !== null && (
        <button
          type="button"
          disabled={isLoading}
          onClick={() => loadPage(nextCursor, true)}
        >
          {isLoading ? "Loading..." : "Load more"}
        </button>
      )}
      {posts.length === 0 && !isLoading && <p>No posts yet.</p>}
    </section>
  );
}

export default PostsListPage;
