-- @description Aggregate post statistics per user.
SELECT
  u.id                                   AS "userId",
  u.name                                 AS "userName",
  COUNT(p.id)                            AS "postCount",
  COUNT(p.id) FILTER (WHERE p.published) AS "publishedCount",
  MAX(p."createdAt")                     AS "latestPostDate"
FROM "User" u
LEFT JOIN "Post" p ON p."authorId" = u.id
GROUP BY u.id, u.name
ORDER BY u.id;
