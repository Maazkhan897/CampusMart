# CampusMart viva guide
## 15-minute presentation
- 0:00?2:00 Origin, actors, requirements and architecture.
- 2:00?4:00 Home, catalogue, nested categories, storefront, help and SEO.
- 4:00?6:00 App Router routes, route groups, server/client boundaries, rendering matrix.
- 6:00?9:00 Buyer registration, reservation, wishlist, order ownership and reviews.
- 9:00?11:00 Vendor dashboard, edit price, immediately revisit public product, admin approval.
- 11:00?13:00 Transaction safety, test results, EXPLAIN ANALYZE, N+1 and cursor pagination.
- 13:00?15:00 Lighthouse, bundle analyzer, deployment requirements, limitations and questions.
## Common viva questions
**Why integer prices?** Floating point arithmetic can introduce rounding errors; integer minor units preserve exact stored prices.
**Why use an atomic update?** PostgreSQL locks the matched row and checks the conditional stock predicate under concurrency. The transaction creates the associated order only if stock was decremented.
**Why session cookies and server authorization?** Cookies establish identity, and the server independently verifies role and object ownership for every protected operation.
**Why cache publicly visible records?** The same product data is shared by visitors; timed revalidation reduces query work. Tag invalidation expires cached data after product mutations.
**Why stream reviews?** Reviews update independently of the cached shell. Suspense allows the product details to arrive before the uncached list.
**Why keyset pagination?** The index can seek directly from the final cursor tuple; OFFSET reads and discards preceding rows.
**Why not fetch API from a server component?** It can query the shared data layer directly and avoid an extra HTTP round trip.
**Why use a template?** It remounts for each navigation, allowing the entrance animation; the sidebar's layout stays mounted.
**What is the main limitation?** Need a production hosting account with PostgreSQL and durable uploads, plus verified production performance and team contributions.
