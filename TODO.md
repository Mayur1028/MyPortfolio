# TODO (Production domain + readiness)

- [x] Update backend CORS default origin to https://mayursdev.online
- [ ] Update backend runtime log fallback FRONTEND value to https://mayursdev.online (if needed)
- [x] Update frontend axios baseURL fallback to https://mayursdev.online/api
- [x] Update frontend dev proxy target to https://mayursdev.online (note: only affects `npm run dev`)
- [ ] Re-scan for remaining localhost / http://localhost hardcodes
- [ ] Build frontend and run backend in production mode for smoke test
- [ ] Verify Razorpay webhook under HTTPS (ensure webhook URL uses /api/payments/webhook)
