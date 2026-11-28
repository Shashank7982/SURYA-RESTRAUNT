import { useLang } from "./LanguageProvider";

/** Opening hours and guest reviews in the active language. */
export function useLocalizedContent() {
  const { t } = useLang();

  const hours = [
    {
      days: t("hours.mainDays"),
      times: [t("hours.lunch"), t("hours.dinner")],
    },
    { days: t("hours.tuesday"), times: [t("hours.closed")] },
  ];

  const reviews = [
    { text: t("review.1"), author: "Maria S.", when: t("review.1.when") },
    { text: t("review.2"), author: "Thomas K.", when: t("review.2.when") },
    { text: t("review.3"), author: "Sarah M.", when: t("review.3.when") },
  ];

  return { hours, reviews };
}
