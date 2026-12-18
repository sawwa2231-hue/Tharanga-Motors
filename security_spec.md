# Security Specification — Tharanga TVS Motors Firestore Rules

## 1. Data Invariants
1. Public catalog items (`/catalog/{vehicleId}`), showroom contact settings (`/settings/{settingId}`), storefront site config (`/siteConfig/{configId}`), and delivery gallery photos (`/galleryPhotos/{photoId}`) contain zero PII and may be modified only by verified admins (`vihangarukshan31@gmail.com`, `sawrikasuraj759@gmail.com`, or `/admins/{uid}`).
2. Customer PII records (`/orders`, `/serviceBookings`, `/enquiries`) may only be read (`get`/`list`) by verified admins or the authenticated user whose `uid == customerUid`.
3. Every customer-submitted order, service booking, or enquiry must start with `status == 'Pending'` and `createdAt == request.time`.
4. Only verified admins may update `status` on orders, service bookings, or enquiries, and `createdAt`/`customerUid` remain immutable.
5. Customer reviews (`/reviews/{reviewId}`) require a verified Google user (`email_verified == true`), `authorUid == request.auth.uid`, rating `1..5`, and contain zero PII.

## 2. Dirty Dozen Attack Vectors (Must All Yield PERMISSION_DENIED)
1. Unauthenticated write to `/catalog/tvs-raider-125` or `/siteConfig/main` or `/galleryPhotos/gal-1`
2. Unauthenticated write to `/settings/showroom`
3. Unverified email claim spoofing (`email: 'vihangarukshan31@gmail.com'`, `email_verified: false`) writing to `/siteConfig/main` or `/catalog`
4. Shadow field injection on `/orders` (e.g. `isAdmin: true`)
5. Pre-approved order status injection (`status: 'Completed'` on create)
6. Spoofed timestamp on `/serviceBookings` (`createdAt` != `request.time`)
7. Non-owner reading another customer's order in `/orders/{orderId}`
8. Blanket `list` query on `/orders` by unauthenticated user
9. Customer changing their own order `status` via `update`
10. Oversized 10KB string injected into `/enquiries` `notes` or document ID
11. Unauthenticated user forging a review with `authorUid` of another user
12. Direct write to `/admins/{uid}` to escalate privileges
