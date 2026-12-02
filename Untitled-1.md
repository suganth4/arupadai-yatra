arupadai-yatra/
│
├── assets/
│ ├── images/
│ │ ├── murugan/
│ │ ├── temples/
│ │ └── backgrounds/
│ ├── icons/
│ ├── icon.png
│ ├── adaptive-icon.png
│ └── splash.png
│
├── src/
│ ├── app/
│ │ ├── _layout.tsx
│ │ ├── index.tsx
│ │ │
│ │ ├── (auth)/
│ │ │ ├── _layout.tsx
│ │ │ ├── language.tsx
│ │ │ ├── login.tsx
│ │ │ ├── verify-otp.tsx
│ │ │ └── select-role.tsx
│ │ │
│ │ ├── (admin)/
│ │ │ ├── _layout.tsx
│ │ │ ├── (tabs)/
│ │ │ │ ├── _layout.tsx
│ │ │ │ ├── dashboard.tsx
│ │ │ │ ├── members.tsx
│ │ │ │ ├── expenses.tsx
│ │ │ │ ├── yatra.tsx
│ │ │ │ └── more.tsx
│ │ │ ├── create-trip.tsx
│ │ │ ├── add-member.tsx
│ │ │ ├── add-expense.tsx
│ │ │ ├── edit-expense/[id].tsx
│ │ │ ├── collect-payment.tsx
│ │ │ ├── vehicle.tsx
│ │ │ ├── temple-checkin.tsx
│ │ │ ├── add-stop.tsx
│ │ │ └── settlement.tsx
│ │ │
│ │ ├── (member)/
│ │ │ ├── _layout.tsx
│ │ │ ├── join-trip.tsx
│ │ │ └── (tabs)/
│ │ │ ├── _layout.tsx
│ │ │ ├── dashboard.tsx
│ │ │ ├── payments.tsx
│ │ │ ├── expenses.tsx
│ │ │ ├── yatra.tsx
│ │ │ └── more.tsx
│ │ │
│ │ └── (shared)/
│ │ ├── expense-details/[id].tsx
│ │ ├── temple-details/[id].tsx
│ │ ├── journey-timeline.tsx
│ │ ├── reports.tsx
│ │ ├── trip-history.tsx
│ │ ├── profile.tsx
│ │ └── settings.tsx
│ │
│ ├── components/
│ │ ├── ui/
│ │ │ ├── AppButton.tsx
│ │ │ ├── AppText.tsx
│ │ │ ├── AppInput.tsx
│ │ │ ├── AppCard.tsx
│ │ │ ├── AppBadge.tsx
│ │ │ ├── AppSelect.tsx
│ │ │ ├── AppModal.tsx
│ │ │ ├── AppBottomSheet.tsx
│ │ │ ├── AppDatePicker.tsx
│ │ │ └── AppSearchBar.tsx
│ │ │
│ │ ├── common/
│ │ │ ├── ScreenContainer.tsx
│ │ │ ├── AppHeader.tsx
│ │ │ ├── LoadingState.tsx
│ │ │ ├── EmptyState.tsx
│ │ │ ├── ErrorState.tsx
│ │ │ └── ConfirmDialog.tsx
│ │ │
│ │ └── devotional/
│ │ ├── VelLogo.tsx
│ │ ├── MuruganHeader.tsx
│ │ ├── TempleCard.tsx
│ │ └── TempleProgress.tsx
│ │
│ ├── features/
│ │ ├── dashboard/
│ │ ├── auth/
│ │ ├── trips/
│ │ ├── members/
│ │ ├── collections/
│ │ ├── expenses/
│ │ ├── vehicles/
│ │ ├── temples/
│ │ ├── journey/
│ │ ├── reports/
│ │ └── settlement/
│ │
│ ├── theme/
│ │ ├── colors.ts
│ │ ├── typography.ts
│ │ ├── spacing.ts
│ │ ├── shadows.ts
│ │ └── index.ts
│ │
│ ├── store/
│ │ ├── auth.store.ts
│ │ ├── trip.store.ts
│ │ ├── member.store.ts
│ │ ├── expense.store.ts
│ │ ├── collection.store.ts
│ │ ├── journey.store.ts
│ │ └── settings.store.ts
│ │
│ ├── mocks/
│ │ ├── trips.mock.ts
│ │ ├── members.mock.ts
│ │ ├── expenses.mock.ts
│ │ ├── payments.mock.ts
│ │ └── journey.mock.ts
│ │
│ ├── constants/
│ │ ├── temples.ts
│ │ ├── categories.ts
│ │ └── app.ts
│ │
│ ├── locales/
│ │ ├── en.json
│ │ ├── ta.json
│ │ └── index.ts
│ │
│ ├── services/
│ │ ├── storage.service.ts
│ │ ├── location.service.ts
│ │ ├── receipt.service.ts
│ │ └── pdf.service.ts
│ │
│ ├── hooks/
│ ├── types/
│ └── utils/
│ ├── currency.ts
│ ├── date.ts
│ └── settlement.ts
│
├── tests/
├── app.json
├── eas.json
├── tsconfig.json
├── eslint.config.js
├── .prettierrc
├── .gitignore
├── package.json
└── README.md
