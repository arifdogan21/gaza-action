## Description

<!--
  What does this PR do?
  Link to issue: Closes #123 / Refs #123
  If this is a security fix, DO NOT reference the issue publicly — use internal tracking only.
-->

**Type of change:**
- [ ] Bug fix (non-breaking change fixing an issue)
- [ ] New feature (non-breaking change adding functionality)
- [ ] Breaking change (fix or feature that changes existing behavior)
- [ ] Documentation update
- [ ] Refactor (no functional change)
- [ ] Performance improvement
- [ ] Security fix (internal tracking only)
- [ ] Translation / i18n
- [ ] CI/CD / Infrastructure
- [ ] Chore (dependency updates, formatting, etc.)

## Related Issue

Closes #<!-- issue number -->
Refs #<!-- issue number -->

## Changes Made

<!--
  List the key changes in this PR.
  Be specific — reviewers shouldn't have to guess.
-->

-
-
-

## Testing

<!--
  How did you test this?
  Include commands, test cases, manual verification steps.
-->

**Automated tests:**
- [ ] Unit tests pass (`pnpm test`)
- [ ] Integration tests pass
- [ ] E2E tests pass (`pnpm test:e2e`)
- [ ] New tests added for new functionality

**Manual testing:**
- [ ] Tested locally with `make dev`
- [ ] Tested in staging environment
- [ ] Verified RTL languages (ar, fa, ur, he, ku, ps)
- [ ] Verified offline/PWA functionality
- [ ] Verified federation (ActivityPub) flow
- [ ] Verified Matrix integration (chat, bots)
- [ ] Verified translation (Bergamot + LibreTranslate)

**Security:**
- [ ] No secrets in code/logs (`pnpm secret:scan`)
- [ ] No new vulnerabilities (`pnpm security:audit`)
- [ ] Input validation/sanitization added where needed
- [ ] Rate limiting considered
- [ ] OpSec review (if user-facing feature)

## Screenshots / Recordings

<!--
  Drag and drop screenshots or link to Loom/Video for UI changes.
  Required for any user-facing changes.
-->

| Before | After |
|--------|-------|
|        |       |

## Checklist

### Code Quality
- [ ] Code follows project style (`pnpm lint`, `pnpm format:check`)
- [ ] TypeScript types strict (`pnpm typecheck`)
- [ ] No `any` types without justification
- [ ] No console.log/debugger left in code
- [ ] Comments for complex logic

### Architecture
- [ ] Follows ADR decisions (check `docs/adr/`)
- [ ] No tight coupling between packages
- [ ] Database migrations included (if schema change)
- [ ] Backward compatible (or migration path documented)

### Internationalization (i18n)
- [ ] All user-facing strings in `packages/i18n/locales/`
- [ ] No hardcoded strings in components
- [ ] RTL tested for new UI
- [ ] Pluralization handled correctly
- [ ] Translation keys follow naming convention (`feature.action.description`)

### Accessibility (a11y)
- [ ] Semantic HTML used
- [ ] ARIA labels where needed
- [ ] Keyboard navigation works
- [ ] Color contrast meets WCAG 2.1 AA
- [ ] Focus indicators visible
- [ ] Screen reader tested (NVDA/VoiceOver)

### Federation / Matrix
- [ ] ActivityPub objects follow vocabulary (`docs/spec/vocabulary.jsonld`)
- [ ] HTTP Signatures verified on inbound
- [ ] Outbound activities signed correctly
- [ ] Matrix room provisioning works
- [ ] Bot commands tested

### Documentation
- [ ] README updated (if user-facing change)
- [ ] API docs updated (OpenAPI/Swagger)
- [ ] ADR created/updated (if architectural decision)
- [ ] CHANGELOG.md entry added (for releases)
- [ ] Migration guide (if breaking change)

### Deployment
- [ ] Docker images build successfully
- [ ] Health checks pass
- [ ] Environment variables documented
- [ ] Secrets not in code (use Vault/sealed-secrets)
- [ ] Rollback plan considered

## Breaking Changes

<!--
  If this is a breaking change, describe:
  1. What breaks
  2. Migration path
  3. Deprecation timeline
-->

N/A

## Additional Notes

<!--
  Any other information reviewers should know:
  - Performance implications
  - Future work / TODOs
  - Known limitations
  - Credits / co-authors
-->

---

**By submitting this PR, I confirm:**
- [ ] I have read the [Contributing Guide](CONTRIBUTING.md)
- [ ] I have read the [Code of Conduct](CODE_OF_CONDUCT.md)
- [ ] This PR does not contain secrets, PII, or sensitive operational data
- [ ] I have tested this change appropriately