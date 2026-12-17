# Roadmap

Done: sign-in, owner account (gowthamschoolgp@gmail.com), storage and access rules, 30-day clean-up of delivered data, welcome page, dark mode, Add reel page, Production page, packing maths with tests.

Open (paused: workspace out of credits):
- Packing page (`/packing`): merged per ml size, multiple weight x bundle lines, wastage, net packed, "X kg more to pack". Data hooks exist in `src/hooks/use-factory.ts`, maths in `src/lib/packing.ts`.
- Delivery page (`/delivery`, owner only): record delivered bundles from packed stock, undelivered stock, mark ml size delivered, 30-day countdown list.
- Stock page (`/stock`, owner only): full stock table and reel counts.
- Team page (`/team`, owner only): approve or remove workers.
- Add the four pages back to the menu in `src/routes/_authenticated.tsx`.
- Check the app in a browser signed in (nothing has been checked in the running app yet) and run `bunx vitest run`.
