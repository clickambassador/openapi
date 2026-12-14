# Changelog

One entry per snapshot of the live API description, newest first, written by `scripts/snapshot.mjs` from the difference
with the snapshot before it. A snapshot's tag is the UTC date it was taken (`2026-12-12`, then `2026-12-12.2`).
"Breaking" means an existing caller can stop working: an operation removed or moved, an input removed, newly required or
tightened, an output field removed, renamed, retyped or made nullable.

<!-- snapshots -->

## 2026-12-14 (breaking)

2 operation(s) added, 0 removed, 24 changed.

### Breaking

- `drafts.list`: output `200.data[].postMatch.ok` can now be null
- `drafts.get`: output `200.data.postMatch.ok` can now be null
- `drafts.approve`: output `200.data.postMatch.ok` can now be null
- `drafts.request_changes`: output `200.data.postMatch.ok` can now be null
- `drafts.reject`: output `200.data.postMatch.ok` can now be null
- `sandbox.drafts.submit`: output `201.data.postMatch.ok` can now be null
- `creator.drafts.list`: output `200.data[].postMatch.ok` can now be null
- `creator.drafts.submit`: output `201.data.postMatch.ok` can now be null
- `creator.drafts.get`: output `200.data.postMatch.ok` can now be null
- `creator.drafts.revise`: output `200.data.postMatch.ok` can now be null

### Worth a look

- `profile.get`: output `200.data.socialAccounts[].ownershipProof` gained value(s): dm_code
- `profile.update`: output `200.data.socialAccounts[].ownershipProof` gained value(s): dm_code
- `social_accounts.list`: output `200.data[].ownershipProof` gained value(s): dm_code
- `social_accounts.add`: output `201.data.ownershipProof` gained value(s): dm_code

### Added

- `social_accounts.message_code.send`: new operation (POST /api/v1/creator/social-accounts/{id}/message-code, creator)
- `social_accounts.message_code.confirm`: new operation (POST /api/v1/creator/social-accounts/{id}/message-code/confirm, creator)
- `campaigns.create`: input `body.config(object).countryRateBasis` added (optional)
- `campaigns.create`: input `body.brief.spokenMentions` added (optional)
- `campaigns.update`: input `body.config(object).countryRateBasis` added (optional)
- `campaigns.update`: input `body.brief.spokenMentions` added (optional)
- `drafts.list`: output `200.data[].checks[].kind` added
- `drafts.list`: output `200.data[].checks[].value` added
- `drafts.list`: output `200.data[].checks[].caption` added
- `drafts.list`: output `200.data[].checks[].transcript` added
- `drafts.list`: output `200.data[].checks[].atSeconds` added
- `drafts.list`: output `200.data[].transcript` added
- `drafts.list`: output `200.data[].postMatch.checks` added
- `drafts.get`: output `200.data.checks[].kind` added
- `drafts.get`: output `200.data.checks[].value` added
- `drafts.get`: output `200.data.checks[].caption` added
- `drafts.get`: output `200.data.checks[].transcript` added
- `drafts.get`: output `200.data.checks[].atSeconds` added
- `drafts.get`: output `200.data.transcript` added
- `drafts.get`: output `200.data.postMatch.checks` added
- `drafts.approve`: output `200.data.checks[].kind` added
- `drafts.approve`: output `200.data.checks[].value` added
- `drafts.approve`: output `200.data.checks[].caption` added
- `drafts.approve`: output `200.data.checks[].transcript` added
- `drafts.approve`: output `200.data.checks[].atSeconds` added
- `drafts.approve`: output `200.data.transcript` added
- `drafts.approve`: output `200.data.postMatch.checks` added
- `drafts.request_changes`: output `200.data.checks[].kind` added
- `drafts.request_changes`: output `200.data.checks[].value` added
- `drafts.request_changes`: output `200.data.checks[].caption` added
- `drafts.request_changes`: output `200.data.checks[].transcript` added
- `drafts.request_changes`: output `200.data.checks[].atSeconds` added
- `drafts.request_changes`: output `200.data.transcript` added
- `drafts.request_changes`: output `200.data.postMatch.checks` added
- `drafts.reject`: output `200.data.checks[].kind` added
- `drafts.reject`: output `200.data.checks[].value` added
- `drafts.reject`: output `200.data.checks[].caption` added
- `drafts.reject`: output `200.data.checks[].transcript` added
- `drafts.reject`: output `200.data.checks[].atSeconds` added
- `drafts.reject`: output `200.data.transcript` added
- `drafts.reject`: output `200.data.postMatch.checks` added
- `creators.search`: input `query.verifiedAudience` added (optional)
- `creators.search`: output `200.data[].audience.asOf` added
- `webhooks.create`: input `body.events[]` gained value(s): social_account.verification_lapsed
- `webhooks.update`: input `body.events[]` gained value(s): social_account.verification_lapsed
- `sandbox.drafts.submit`: output `201.data.checks[].kind` added
- `sandbox.drafts.submit`: output `201.data.checks[].value` added
- `sandbox.drafts.submit`: output `201.data.checks[].caption` added
- `sandbox.drafts.submit`: output `201.data.checks[].transcript` added
- `sandbox.drafts.submit`: output `201.data.checks[].atSeconds` added
- `sandbox.drafts.submit`: output `201.data.transcript` added
- `sandbox.drafts.submit`: output `201.data.postMatch.checks` added
- `sandbox.publications.submit`: input `body.videoUrl` added (optional)
- `profile.get`: output `200.data.audience.asOf` added
- `profile.get`: output `200.data.socialAccounts[].verifyAgainBy` added
- `profile.get`: output `200.data.socialAccounts[].messageCodeSentAt` added
- `profile.update`: output `200.data.audience.asOf` added
- `profile.update`: output `200.data.socialAccounts[].verifyAgainBy` added
- `profile.update`: output `200.data.socialAccounts[].messageCodeSentAt` added
- `social_accounts.list`: output `200.data[].verifyAgainBy` added
- `social_accounts.list`: output `200.data[].messageCodeSentAt` added
- `social_accounts.add`: output `201.data.verifyAgainBy` added
- `social_accounts.add`: output `201.data.messageCodeSentAt` added
- `creator.campaigns.get`: output `200.data.brief.spokenMentions` added
- `creator.campaigns.get`: output `200.data.terms(clipping).countryRateBasis` added
- `creator.invitations.get`: output `200.data.campaign.brief.spokenMentions` added
- `creator.drafts.list`: output `200.data[].checks[].kind` added
- `creator.drafts.list`: output `200.data[].checks[].value` added
- `creator.drafts.list`: output `200.data[].checks[].caption` added
- `creator.drafts.list`: output `200.data[].checks[].transcript` added
- `creator.drafts.list`: output `200.data[].checks[].atSeconds` added
- `creator.drafts.list`: output `200.data[].transcript` added
- `creator.drafts.list`: output `200.data[].postMatch.checks` added
- `creator.drafts.submit`: output `201.data.checks[].kind` added
- `creator.drafts.submit`: output `201.data.checks[].value` added
- `creator.drafts.submit`: output `201.data.checks[].caption` added
- `creator.drafts.submit`: output `201.data.checks[].transcript` added
- `creator.drafts.submit`: output `201.data.checks[].atSeconds` added
- `creator.drafts.submit`: output `201.data.transcript` added
- `creator.drafts.submit`: output `201.data.postMatch.checks` added
- `creator.drafts.get`: output `200.data.checks[].kind` added
- `creator.drafts.get`: output `200.data.checks[].value` added
- `creator.drafts.get`: output `200.data.checks[].caption` added
- `creator.drafts.get`: output `200.data.checks[].transcript` added
- `creator.drafts.get`: output `200.data.checks[].atSeconds` added
- `creator.drafts.get`: output `200.data.transcript` added
- `creator.drafts.get`: output `200.data.postMatch.checks` added
- `creator.drafts.revise`: output `200.data.checks[].kind` added
- `creator.drafts.revise`: output `200.data.checks[].value` added
- `creator.drafts.revise`: output `200.data.checks[].caption` added
- `creator.drafts.revise`: output `200.data.checks[].transcript` added
- `creator.drafts.revise`: output `200.data.checks[].atSeconds` added
- `creator.drafts.revise`: output `200.data.transcript` added
- `creator.drafts.revise`: output `200.data.postMatch.checks` added
- `public.campaigns.get`: output `200.data.brief.spokenMentions` added
- `public.campaigns.get`: output `200.data.terms(clipping).countryRateBasis` added
- `public.creators.get`: output `200.data.audience.asOf` added

### Changed

- `webhooks.create`: input `body.events` maxItems: 39 → 40
- `webhooks.update`: input `body.events` maxItems: 39 → 40

## 2026-12-13.3 (breaking)

3 operation(s) added, 0 removed, 34 changed.

### Breaking

- `invitations.create`: new required input `body.target(handles)`

### Added

- `organization.ai_key.set`: new operation (PUT /api/v1/organization/ai-key, business)
- `organization.ai_key.remove`: new operation (DELETE /api/v1/organization/ai-key, business)
- `creator.publications.ad_code.set`: new operation (PUT /api/v1/creator/publications/{id}/ad-code, creator)
- `campaigns.create`: input `body.config(object).rights` added (optional)
- `campaigns.update`: input `body.config(object).rights` added (optional)
- `invitations.list`: output `200.data[].platform` added
- `invitations.list`: output `200.data[].handle` added
- `invitations.create`: output `201.data[].platform` added
- `invitations.create`: output `201.data[].handle` added
- `invitations.revoke`: output `200.data.platform` added
- `invitations.revoke`: output `200.data.handle` added
- `invitations.resend`: output `200.data.platform` added
- `invitations.resend`: output `200.data.handle` added
- `drafts.list`: output `200.data[].postMatch.frames` added
- `drafts.get`: output `200.data.postMatch.frames` added
- `drafts.approve`: output `200.data.postMatch.frames` added
- `drafts.request_changes`: output `200.data.postMatch.frames` added
- `drafts.reject`: output `200.data.postMatch.frames` added
- `publications.list`: input `query.creatorId` added (optional)
- `publications.list`: input `query.angle` added (optional)
- `publications.list`: output `200.data[].angle` added
- `publications.list`: output `200.data[].adCode` added
- `publications.list`: output `200.data[].adCodeAt` added
- `publications.list`: output `200.data[].duplicateOfId` added
- `publications.list`: output `200.data[].currency` added
- `publications.list`: output `200.data[].downloadUrl` added
- `publications.list`: output `200.data[].rights` added
- `publications.review`: output `200.data.angle` added
- `publications.review`: output `200.data.adCode` added
- `publications.review`: output `200.data.adCodeAt` added
- `publications.review`: output `200.data.duplicateOfId` added
- `publications.get`: output `200.data.angle` added
- `publications.get`: output `200.data.adCode` added
- `publications.get`: output `200.data.adCodeAt` added
- `publications.get`: output `200.data.duplicateOfId` added
- `creators.search`: output `200.data[].audience.verified` added
- `sandbox.drafts.submit`: output `201.data.postMatch.frames` added
- `sandbox.publications.submit`: output `201.data.angle` added
- `sandbox.publications.submit`: output `201.data.adCode` added
- `sandbox.publications.submit`: output `201.data.adCodeAt` added
- `sandbox.publications.submit`: output `201.data.duplicateOfId` added
- `sandbox.publications.set_views`: output `200.data.angle` added
- `sandbox.publications.set_views`: output `200.data.adCode` added
- `sandbox.publications.set_views`: output `200.data.adCodeAt` added
- `sandbox.publications.set_views`: output `200.data.duplicateOfId` added
- `organization.get`: output `200.data.aiKeySet` added
- `organization.update`: output `200.data.aiKeySet` added
- `organization.page.update`: output `200.data.aiKeySet` added
- `profile.get`: output `200.data.audience.verified` added
- `profile.update`: output `200.data.audience.verified` added
- `creator.campaigns.get`: output `200.data.terms(clipping).rights` added
- `creator.drafts.list`: output `200.data[].postMatch.frames` added
- `creator.drafts.submit`: output `201.data.postMatch.frames` added
- `creator.drafts.get`: output `200.data.postMatch.frames` added
- `creator.drafts.revise`: output `200.data.postMatch.frames` added
- `creator.publications.list`: output `200.data[].angle` added
- `creator.publications.list`: output `200.data[].adCode` added
- `creator.publications.list`: output `200.data[].adCodeAt` added
- `creator.publications.list`: output `200.data[].duplicateOfId` added
- `creator.publications.list`: output `200.data[].rights` added
- `creator.publications.submit`: input `body.angle` added (optional)
- `creator.publications.submit`: output `201.data.angle` added
- `creator.publications.submit`: output `201.data.adCode` added
- `creator.publications.submit`: output `201.data.adCodeAt` added
- `creator.publications.submit`: output `201.data.duplicateOfId` added
- `creator.publications.get`: output `200.data.angle` added
- `creator.publications.get`: output `200.data.adCode` added
- `creator.publications.get`: output `200.data.adCodeAt` added
- `creator.publications.get`: output `200.data.duplicateOfId` added
- `creator.publications.get`: output `200.data.rights` added
- `creator.publications.update`: output `200.data.angle` added
- `creator.publications.update`: output `200.data.adCode` added
- `creator.publications.update`: output `200.data.adCodeAt` added
- `creator.publications.update`: output `200.data.duplicateOfId` added
- `public.campaigns.get`: output `200.data.terms(clipping).rights` added
- `public.creators.get`: output `200.data.audience.verified` added

## 2026-12-13.2 (breaking)

26 operation(s) added, 0 removed, 39 changed.

### Breaking

- `campaigns.create`: input `body.eligibility{}` removed
- `campaigns.create`: input `body.config{}` removed
- `campaigns.create`: input `body.brief{}` removed
- `campaigns.create`: input `body.config` changed type: object → anyOf
- `campaigns.update`: input `body.eligibility{}` removed
- `campaigns.update`: input `body.config{}` removed
- `campaigns.update`: input `body.brief{}` removed
- `campaigns.update`: input `body.config` changed type: object → anyOf
- `invitations.create`: new required input `body.target(emails)`
- `invitations.create`: new required input `body.target(list)`
- `invitations.create`: new required input `body.target(campaign)`

### Worth a look

- `campaigns.listing.get`: output `200.data.questions[].type` gained value(s): file
- `campaigns.listing.update`: output `200.data.questions[].type` gained value(s): file
- `creator.campaigns.get`: output `200.data.presentation.questions[].type` gained value(s): file
- `public.campaigns.get`: output `200.data.presentation.questions[].type` gained value(s): file

### Added

- `drafts.list`: new operation (GET /api/v1/drafts, business)
- `drafts.get`: new operation (GET /api/v1/drafts/{id}, business)
- `drafts.approve`: new operation (POST /api/v1/drafts/{id}/approve, business)
- `drafts.request_changes`: new operation (POST /api/v1/drafts/{id}/request-changes, business)
- `drafts.reject`: new operation (POST /api/v1/drafts/{id}/reject, business)
- `drafts.bulk_review`: new operation (POST /api/v1/drafts/bulk-review, business)
- `invoices.list`: new operation (GET /api/v1/invoices, business)
- `webhooks.list`: new operation (GET /api/v1/webhooks, business)
- `webhooks.create`: new operation (POST /api/v1/webhooks, business)
- `webhooks.update`: new operation (PATCH /api/v1/webhooks/{id}, business)
- `webhooks.delete`: new operation (DELETE /api/v1/webhooks/{id}, business)
- `webhooks.rotate_secret`: new operation (POST /api/v1/webhooks/{id}/rotate-secret, business)
- `webhooks.test`: new operation (POST /api/v1/webhooks/{id}/test, business)
- `webhooks.deliveries.list`: new operation (GET /api/v1/webhooks/{id}/deliveries, business)
- `sandbox.creators.list`: new operation (GET /api/v1/sandbox/creators, business)
- `sandbox.creators.create`: new operation (POST /api/v1/sandbox/creators, business)
- `sandbox.join`: new operation (POST /api/v1/sandbox/join, business)
- `sandbox.drafts.submit`: new operation (POST /api/v1/sandbox/drafts, business)
- `sandbox.publications.submit`: new operation (POST /api/v1/sandbox/publications, business)
- `sandbox.publications.set_views`: new operation (POST /api/v1/sandbox/publications/{id}/views, business)
- `assets.upload_url`: new operation (POST /api/v1/assets/upload-url, business)
- `creator.drafts.list`: new operation (GET /api/v1/creator/drafts, creator)
- `creator.drafts.submit`: new operation (POST /api/v1/creator/drafts, creator)
- `creator.drafts.get`: new operation (GET /api/v1/creator/drafts/{id}, creator)
- `creator.drafts.revise`: new operation (POST /api/v1/creator/drafts/{id}/revise, creator)
- `creator.uploads.create`: new operation (POST /api/v1/creator/uploads, creator)
- `organizations.list`: output `200.data[].creditLimitCents` added
- `organizations.list`: output `200.data[].sandbox` added
- `organizations.create`: input `body.sandbox` added (optional)
- `organizations.create`: output `201.data.creditLimitCents` added
- `organizations.create`: output `201.data.sandbox` added
- `campaigns.create`: input `query.dry_run` added (optional)
- `campaigns.create`: input `body.eligibility.countries` added (optional)
- `campaigns.create`: input `body.eligibility.platforms` added (optional)
- `campaigns.create`: input `body.eligibility.minFollowers` added (optional)
- `campaigns.create`: input `body.eligibility.categories` added (optional)
- `campaigns.create`: input `body.eligibility.requireVerifiedAccount` added (optional)
- `campaigns.create`: input `body.eligibility.requireApproval` added (optional)
- `campaigns.create`: input `body.eligibility.autoApprove` added (optional)
- `campaigns.create`: input `body.config(object)` added (optional)
- `campaigns.create`: input `body.brief.objective` added (optional)
- `campaigns.create`: input `body.brief.messaging` added (optional)
- `campaigns.create`: input `body.brief.requiredMentions` added (optional)
- `campaigns.create`: input `body.brief.hashtags` added (optional)
- `campaigns.create`: input `body.brief.prohibitedClaims` added (optional)
- `campaigns.create`: input `body.brief.angles` added (optional)
- `campaigns.create`: input `body.brief.lengthGuidance` added (optional)
- `campaigns.create`: input `body.brief.minSeconds` added (optional)
- `campaigns.create`: input `body.brief.maxSeconds` added (optional)
- `campaigns.create`: input `body.brief.aspectRatio` added (optional)
- `campaigns.create`: input `body.brief.editingRequirements` added (optional)
- `campaigns.create`: input `body.brief.platformNotes` added (optional)
- `campaigns.create`: input `body.brief.disclosure` added (optional)
- `campaigns.create`: input `body.brief.publicationInstructions` added (optional)
- `campaigns.create`: input `body.brief.exampleUrls` added (optional)
- `campaigns.create`: output `201.data.sandbox` added
- `campaigns.get`: output `200.data.campaign.sandbox` added
- `campaigns.update`: input `body.eligibility.countries` added (optional)
- `campaigns.update`: input `body.eligibility.platforms` added (optional)
- `campaigns.update`: input `body.eligibility.minFollowers` added (optional)
- `campaigns.update`: input `body.eligibility.categories` added (optional)
- `campaigns.update`: input `body.eligibility.requireVerifiedAccount` added (optional)
- `campaigns.update`: input `body.eligibility.requireApproval` added (optional)
- `campaigns.update`: input `body.eligibility.autoApprove` added (optional)
- `campaigns.update`: input `body.config(object)` added (optional)
- `campaigns.update`: input `body.brief.objective` added (optional)
- `campaigns.update`: input `body.brief.messaging` added (optional)
- `campaigns.update`: input `body.brief.requiredMentions` added (optional)
- `campaigns.update`: input `body.brief.hashtags` added (optional)
- `campaigns.update`: input `body.brief.prohibitedClaims` added (optional)
- `campaigns.update`: input `body.brief.angles` added (optional)
- `campaigns.update`: input `body.brief.lengthGuidance` added (optional)
- `campaigns.update`: input `body.brief.minSeconds` added (optional)
- `campaigns.update`: input `body.brief.maxSeconds` added (optional)
- `campaigns.update`: input `body.brief.aspectRatio` added (optional)
- `campaigns.update`: input `body.brief.editingRequirements` added (optional)
- `campaigns.update`: input `body.brief.platformNotes` added (optional)
- `campaigns.update`: input `body.brief.disclosure` added (optional)
- `campaigns.update`: input `body.brief.publicationInstructions` added (optional)
- `campaigns.update`: input `body.brief.exampleUrls` added (optional)
- `campaigns.update`: output `200.data.sandbox` added
- `campaigns.publish`: output `200.data.sandbox` added
- `campaigns.pause`: output `200.data.sandbox` added
- `campaigns.resume`: output `200.data.sandbox` added
- `campaigns.complete`: output `200.data.sandbox` added
- `campaigns.cancel`: output `200.data.sandbox` added
- `campaigns.archive`: output `200.data.sandbox` added
- `campaigns.listing.update`: input `body.questions[].type` gained value(s): file
- `invitations.list`: output `200.data[].followUpDays` added
- `invitations.list`: output `200.data[].followUpsSent` added
- `invitations.create`: input `body.followUpDays` added (optional)
- `invitations.create`: output `201.data[].followUpDays` added
- `invitations.create`: output `201.data[].followUpsSent` added
- `invitations.revoke`: output `200.data.followUpDays` added
- `invitations.revoke`: output `200.data.followUpsSent` added
- `invitations.resend`: output `200.data.followUpDays` added
- `invitations.resend`: output `200.data.followUpsSent` added
- `publications.list`: input `query.platform` added (optional)
- `publications.list`: input `query.minViews` added (optional)
- `publications.list`: input `query.sort` added (optional)
- `publications.list`: output `200.data[].campaignName` added
- `conversions.list`: output `200.totals.signups` added
- `conversions.list`: output `200.totals.purchases` added
- `conversions.list`: output `200.totals.costPerSignupCents` added
- `conversions.list`: output `200.totals.costPerCustomerCents` added
- `creators.search`: input `query.audienceCountry` added (optional)
- `creators.search`: input `query.minAudiencePercent` added (optional)
- `creators.search`: output `200.data[].audience` added
- `organization.get`: output `200.data.creditLimitCents` added
- `organization.get`: output `200.data.sandbox` added
- `organization.update`: output `200.data.creditLimitCents` added
- `organization.update`: output `200.data.sandbox` added
- `organization.page.update`: output `200.data.creditLimitCents` added
- `organization.page.update`: output `200.data.sandbox` added
- `profile.get`: output `200.data.audience` added
- `profile.update`: input `body.audience` added (optional)
- `profile.update`: output `200.data.audience` added
- `marketplace.campaigns.search`: output `200.data[].headline(clipping).fundingLabel` added
- `marketplace.campaigns.search`: output `200.data[].headline(ambassador).fundingLabel` added
- `marketplace.recommendations.list`: output `200.data[].headline(clipping).fundingLabel` added
- `marketplace.recommendations.list`: output `200.data[].headline(ambassador).fundingLabel` added
- `favorites.list`: output `200.data.campaigns[].headline(clipping).fundingLabel` added
- `favorites.list`: output `200.data.campaigns[].headline(ambassador).fundingLabel` added
- `creator.campaigns.list`: output `200.data[].campaign.headline(clipping).fundingLabel` added
- `creator.campaigns.list`: output `200.data[].campaign.headline(ambassador).fundingLabel` added
- `creator.campaigns.get`: output `200.data.headline(clipping).fundingLabel` added
- `creator.campaigns.get`: output `200.data.headline(ambassador).fundingLabel` added
- `creator.campaigns.get`: output `200.data.brief.angles` added
- `creator.campaigns.get`: output `200.data.brief.minSeconds` added
- `creator.campaigns.get`: output `200.data.brief.maxSeconds` added
- `creator.campaigns.get`: output `200.data.brief.aspectRatio` added
- `creator.campaigns.get`: output `200.data.terms(clipping).approval` added
- `creator.campaigns.get`: output `200.data.terms(clipping).funding` added
- `creator.campaigns.get`: output `200.data.terms(clipping).maxSpendPerDayCents` added
- `creator.campaigns.get`: output `200.data.terms(clipping).maxSpendPerWeekCents` added
- `creator.campaigns.get`: output `200.data.terms(clipping).cpmCentsByPlatform` added
- `creator.campaigns.get`: output `200.data.terms(clipping).cpmCentsByCountry` added
- `creator.campaigns.get`: output `200.data.terms(clipping).budgetShareByPlatform` added
- `creator.campaigns.get`: output `200.data.terms(clipping).referralCampaignId` added
- `creator.campaigns.get`: output `200.data.terms(clipping).keepUpDays` added
- `creator.campaigns.get`: output `200.data.terms(clipping).viewWindowDays` added
- `creator.invitations.get`: output `200.data.campaign.brief.angles` added
- `creator.invitations.get`: output `200.data.campaign.brief.minSeconds` added
- `creator.invitations.get`: output `200.data.campaign.brief.maxSeconds` added
- `creator.invitations.get`: output `200.data.campaign.brief.aspectRatio` added
- `creator.invitations.get`: output `200.data.compensation(clipping).fundingLabel` added
- `creator.invitations.get`: output `200.data.compensation(ambassador).fundingLabel` added
- `creator.publications.submit`: input `body.draftId` added (optional)
- `public.campaigns.list`: output `200.data[].headline(clipping).fundingLabel` added
- `public.campaigns.list`: output `200.data[].headline(ambassador).fundingLabel` added
- `public.campaigns.get`: output `200.data.headline(clipping).fundingLabel` added
- `public.campaigns.get`: output `200.data.headline(ambassador).fundingLabel` added
- `public.campaigns.get`: output `200.data.brief.angles` added
- `public.campaigns.get`: output `200.data.brief.minSeconds` added
- `public.campaigns.get`: output `200.data.brief.maxSeconds` added
- `public.campaigns.get`: output `200.data.brief.aspectRatio` added
- `public.campaigns.get`: output `200.data.terms(clipping).approval` added
- `public.campaigns.get`: output `200.data.terms(clipping).funding` added
- `public.campaigns.get`: output `200.data.terms(clipping).maxSpendPerDayCents` added
- `public.campaigns.get`: output `200.data.terms(clipping).maxSpendPerWeekCents` added
- `public.campaigns.get`: output `200.data.terms(clipping).cpmCentsByPlatform` added
- `public.campaigns.get`: output `200.data.terms(clipping).cpmCentsByCountry` added
- `public.campaigns.get`: output `200.data.terms(clipping).budgetShareByPlatform` added
- `public.campaigns.get`: output `200.data.terms(clipping).referralCampaignId` added
- `public.campaigns.get`: output `200.data.terms(clipping).keepUpDays` added
- `public.campaigns.get`: output `200.data.terms(clipping).viewWindowDays` added
- `public.companies.get`: output `200.data.featuredCampaign.headline(clipping).fundingLabel` added
- `public.companies.get`: output `200.data.featuredCampaign.headline(ambassador).fundingLabel` added
- `public.companies.get`: output `200.data.campaigns.items[].headline(clipping).fundingLabel` added
- `public.companies.get`: output `200.data.campaigns.items[].headline(ambassador).fundingLabel` added
- `public.creators.get`: output `200.data.audience` added

### Changed

- `campaigns.program.connect`: summary or description reworded
- `publications.list`: input `query.campaignId` is now optional
- `campaigns.refund`: summary or description reworded
- `assets.create`: summary or description reworded

## 2026-12-13

2 operation(s) added, 0 removed, 4 changed.

### Worth a look

- `me.get`: output `200.data.token.kind` gained value(s): account
- `tokens.list`: output `200.data[].kind` gained value(s): account
- `tokens.create`: output `201.data.token.kind` gained value(s): account
- `tokens.revoke`: output `200.data.kind` gained value(s): account

### Added

- `organizations.list`: new operation (GET /api/v1/organizations, any)
- `organizations.create`: new operation (POST /api/v1/organizations, any)
- scope `organizations:write` added

## 2026-12-12.2 (breaking)

0 operation(s) added, 0 removed, 7 changed.

### Breaking

- `participations.terms.set`: scope: participations:write → participations:write, money:write
- `participations.terms.set`: flag moneyMovement: false → true
- `publications.review`: scope: publications:write → publications:write, money:write
- `publications.review`: flag moneyMovement: false → true
- `publications.metrics.record`: scope: publications:write → publications:write, money:write
- `publications.metrics.record`: flag moneyMovement: false → true
- `conversions.report`: scope: conversions:write → conversions:write, money:write
- `conversions.report`: flag moneyMovement: false → true
- `payout_profile.update`: scope: payouts:write → payouts:write, money:write
- `payout_profile.update`: flag moneyMovement: false → true

### Added

- `creator.notifications.list`: output `200.data[].orgId` added

### Changed

- `rules.create`: summary or description reworded

## 2026-12-12

First snapshot. API version 1.0.0: 206 operations (112 business, 79 creator, 15 for both), 113 named schemas.
