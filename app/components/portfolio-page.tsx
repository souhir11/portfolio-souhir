"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { type ChangeEvent, type FormEvent, useState } from "react";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

type ContactFormData = {
  name: string;
  email: string;
  message: string;
  company: string;
};

type ContactFormErrors = Partial<Record<keyof ContactFormData, string>>;

type ContactApiResponse = {
  success?: boolean;
  id?: string;
  error?: string;
  message?: string;
};

const INITIAL_FORM_DATA: ContactFormData = {
  name: "",
  email: "",
  message: "",
  company: "",
};

const MIN_MESSAGE_LENGTH = 10;
const MAX_MESSAGE_LENGTH = 5000;

export default function PortfolioPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [formErrors, setFormErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const locale = useLocale();
  const t = useTranslations();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const resumeFilePath = "/CVsouhir.pdf";

  const navItems = [
    { label: t("Nav.home"), href: "#home" },
    { label: t("Nav.about"), href: "#about" },
    { label: t("Nav.skills"), href: "#skills" },
    { label: t("Education.label"), href: "#education" },
    { label: t("Nav.projects"), href: "#projects" },
    { label: t("Nav.experience"), href: "#experience" },
    { label: t("Nav.contact"), href: "#contact" },
  ];

  const skills = {
    frontend: [
      "HTML",
      "CSS",
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Tailwind CSS",
    ],
    backend: ["PHP", "Node.js", "Express", "Supabase"],
    database: ["MySQL", "SQL Server", "MongoDB", "Supabase"],
    tools: ["Git", "GitHub", "VS Code", "XAMPP", "Vercel"],
  };

  const projects = [
    {
      title: t("Projects.items.proximity.title"),
      description: t("Projects.items.proximity.description"),
      tech: ["Next.js", "React", "TypeScript", "Supabase"],
      imageSrc: "/projects/Proximity.png",
      imageAlt: "Capture d'ecran du projet Proximity",
    },
    {
      title: t("Projects.items.mdclinic.title"),
      description: t("Projects.items.mdclinic.description"),
      tech: ["WordPress", "ACF Pro", "Polylang"],
      imageSrc: "/projects/MDclinic.png",
      imageAlt: "Capture d'ecran du projet MDClinic",
      liveDemoUrl: "https://mdclinic.proximityagency.ca/",
    },
    {
      title: t("Projects.items.educonnection.title"),
      description: t("Projects.items.educonnection.description"),
      tech: ["WordPress", "ACF Pro", "Polylang"],
      imageSrc: "/projects/educonnexion.png",
      imageAlt: "Capture d'ecran du projet EduConnection",
      liveDemoUrl: "https://educonnexion.org/",
    },
  ];

  const experienceSkills = t.raw("Experience.softSkills") as string[];
  const educationSection =
    locale === "fr"
      ? {
          label: "Formation",
          title: "Formation",
          description:
            "Un parcours académique en informatique qui m’a permis de développer mes compétences en programmation, développement web et analyse.",
          items: [
            {
              title: "Programmeuse Analyste",
              period: "2024 – 2026",
              description: "Diplôme obtenu en juin 2026",
            },
            {
              title: "Licence en Informatique",
              period: "2009 – 2012",
              description: "Diplôme obtenu en Tunisie",
            },
            {
              title: "Certificat français en Java",
              period: "2013",
              description: "Certificat en programmation Java",
            },
          ],
        }
      : {
          label: "Education",
          title: "Education",
          description:
            "An academic background in computer science that helped me develop my skills in programming, web development and analysis.",
          items: [
            {
              title: "Programming Analyst",
              period: "2024 – 2026",
              description: "Diploma obtained in June 2026",
            },
            {
              title: "Bachelor's Degree in Computer Science",
              period: "2009 – 2012",
              description: "Diploma obtained in Tunisia",
            },
            {
              title: "French Java Certificate",
              period: "2013",
              description: "Certificate in Java programming",
            },
          ],
        };

  const sectionMotion = {
    hidden: { opacity: 0, y: 36 },
    visible: { opacity: 1, y: 0 },
  };

  const cardMotion = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0 },
  };

  const setFieldValidityMessage = (
    field: HTMLInputElement | HTMLTextAreaElement,
  ) => {
    field.setCustomValidity("");

    if (field.validity.valueMissing) {
      field.setCustomValidity(t("Contact.form.required"));
      return;
    }

    if (field instanceof HTMLInputElement && field.type === "email") {
      if (
        field.validity.typeMismatch ||
        !emailPattern.test(field.value.trim())
      ) {
        field.setCustomValidity(t("Contact.form.invalidEmail"));
        return;
      }
    }

    if (
      field instanceof HTMLTextAreaElement &&
      field.value.trim().length < MIN_MESSAGE_LENGTH
    ) {
      field.setCustomValidity(t("Contact.form.messageTooShort"));
    }
  };

  const validateForm = (values: ContactFormData) => {
    const nextErrors: ContactFormErrors = {};

    if (!values.name.trim()) {
      nextErrors.name = t("Contact.form.required");
    }

    if (!values.email.trim()) {
      nextErrors.email = t("Contact.form.required");
    } else if (!emailPattern.test(values.email.trim())) {
      nextErrors.email = t("Contact.form.invalidEmail");
    }

    if (!values.message.trim()) {
      nextErrors.message = t("Contact.form.required");
    } else if (values.message.trim().length < MIN_MESSAGE_LENGTH) {
      nextErrors.message = t("Contact.form.messageTooShort");
    } else if (values.message.trim().length > MAX_MESSAGE_LENGTH) {
      nextErrors.message = t("Contact.form.messageTooLong");
    }

    return nextErrors;
  };

  const handleFieldChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setFormErrors((current) => {
      if (!current[name as keyof ContactFormErrors]) {
        return current;
      }

      const nextErrors = { ...current };
      delete nextErrors[name as keyof ContactFormErrors];
      return nextErrors;
    });

    if (successMessage) {
      setSuccessMessage("");
    }

    if (errorMessage) {
      setErrorMessage("");
    }
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      message: formData.message.trim(),
      company: formData.company.trim(),
    };

    const nextErrors = validateForm(payload);

    setFormErrors(nextErrors);
    setSuccessMessage("");
    setErrorMessage("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      let result: ContactApiResponse | null = null;

      try {
        result = (await response.json()) as ContactApiResponse;
      } catch {
        result = null;
      }

      if (!response.ok || !result?.success) {
        setErrorMessage(
          result?.error || result?.message || t("Contact.form.error"),
        );
        return;
      }

      setFormData(INITIAL_FORM_DATA);
      setFormErrors({});
      setSuccessMessage(t("Contact.form.success"));
    } catch (error) {
      console.error("Contact form submission error:", error);
      setErrorMessage(
        error instanceof Error ? error.message : t("Contact.form.error"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.main
      initial="hidden"
      animate="visible"
      className="relative min-h-screen overflow-hidden bg-white text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white via-sky-50 to-sky-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950" />

      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10 lg:px-16">
          <a
            href="#home"
            className="-ml-6 text-xl font-semibold tracking-tight text-slate-950 dark:text-slate-100"
          >
            Souhir
          </a>

          <nav className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-700 transition hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white p-2 text-slate-700 transition hover:border-slate-300 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-700 md:hidden"
              onClick={() => setMenuOpen((current) => !current)}
              aria-expanded={menuOpen}
              aria-label={t("Nav.toggleNavigation")}
            >
              <span className="sr-only">{t("Nav.toggleNavigation")}</span>
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d={
                    menuOpen
                      ? "M6 18L18 6M6 6l12 12"
                      : "M4 7h16M4 12h16M4 17h16"
                  }
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div className="border-t border-slate-200/80 bg-white/95 px-6 py-4 md:hidden dark:border-slate-800/80 dark:bg-slate-950/95">
            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </header>

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-6 py-24 sm:px-10 lg:px-16">
        <motion.section
          id="home"
          className="max-w-3xl space-y-8"
          variants={sectionMotion}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-700">
            {t("Hero.intro")}
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-950 dark:text-slate-100 sm:text-5xl lg:text-6xl">
            {t("Hero.title")}
          </h1>
          <p className="text-lg leading-8 text-slate-600 dark:text-slate-300 sm:text-xl">
            {t("Hero.description")}
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <a
              href={resumeFilePath}
              download="CV_Souhir.pdf"
              className="inline-flex w-full items-center justify-center rounded-full bg-sky-700 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-700/20 transition hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:w-auto"
            >
              {t("Hero.downloadResume")}
            </a>
            <a
              href="#contact"
              className="inline-flex w-full items-center justify-center rounded-full border border-slate-200 bg-white px-8 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-700 dark:hover:bg-slate-800 sm:w-auto"
            >
              {t("Hero.contactMe")}
            </a>
          </div>
        </motion.section>

        <motion.section
          id="about"
          className="mt-24"
          variants={sectionMotion}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-lg shadow-slate-200/40 sm:p-10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/20">
            <div className="space-y-8">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-700">
                  {t("About.label")}
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-100 sm:text-4xl">
                  {t("About.title")}
                </h2>
                <p className="mt-6 max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
                  {t("About.description")}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-950 dark:shadow-slate-950/20">
                  <h3 className="text-lg font-semibold text-slate-950 dark:text-slate-100">
                    {t("About.whatIDoTitle")}
                  </h3>
                  <p className="mt-3 text-slate-600 dark:text-slate-300">
                    {t("About.whatIDoDescription")}
                  </p>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/40 dark:border-slate-800 dark:bg-slate-950 dark:shadow-slate-950/20">
                  <h3 className="text-lg font-semibold text-slate-950 dark:text-slate-100">
                    {t("About.internshipTitle")}
                  </h3>
                  <p className="mt-3 text-slate-600 dark:text-slate-300">
                    {t("About.internshipDescription")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section
          id="skills"
          className="mt-20"
          variants={sectionMotion}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-lg shadow-slate-200/40 sm:p-10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/20">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-700">
                {t("Skills.label")}
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-100 sm:text-4xl">
                {t("Skills.title")}
              </h2>
              <p className="max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
                {t("Skills.description")}
              </p>
            </div>

            <div className="mt-10 grid gap-6 xl:grid-cols-2">
              {[
                { title: t("Skills.frontend"), items: skills.frontend },
                { title: t("Skills.backend"), items: skills.backend },
                { title: t("Skills.database"), items: skills.database },
                { title: t("Skills.tools"), items: skills.tools },
              ].map((group) => (
                <div
                  key={group.title}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm shadow-slate-200/30 dark:border-slate-800 dark:bg-slate-950 dark:shadow-slate-950/20"
                >
                  <h3 className="text-xl font-semibold text-slate-950 dark:text-slate-100">
                    {group.title}
                  </h3>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {group.items.map((item) => (
                      <motion.div
                        key={item}
                        className="group rounded-3xl border border-slate-200 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-200/40 dark:border-slate-800 dark:bg-slate-950 dark:hover:shadow-slate-800"
                        variants={cardMotion}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        whileHover={{ y: -3 }}
                      >
                        <p className="text-sm font-semibold text-slate-950 dark:text-slate-100">
                          {item}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        <motion.section
          id="projects"
          className="mt-20"
          variants={sectionMotion}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-lg shadow-slate-200/40 sm:p-10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/20">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-700">
                {t("Projects.label")}
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-100 sm:text-4xl">
                {t("Projects.title")}
              </h2>
              <p className="max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
                {t("Projects.description")}
              </p>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {projects.map((project) => (
                <motion.article
                  key={project.title}
                  className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/30 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-200/30 dark:border-slate-800 dark:bg-slate-950 dark:shadow-slate-950/20"
                  variants={cardMotion}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  whileHover={{ y: -6, scale: 1.01 }}
                >
                  <div className="h-56 bg-slate-100 p-6 sm:h-64">
                    <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
                      <Image
                        src={project.imageSrc}
                        alt={project.imageAlt}
                        fill
                        sizes="(min-width: 1024px) 28rem, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                  </div>
                  <div className="space-y-5 p-6">
                    <div className="space-y-2">
                      <h3 className="text-xl font-semibold text-slate-950 dark:text-slate-100">
                        {project.title}
                      </h3>
                      <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {project.description}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {project.tech.map((item) => (
                        <span
                          key={item}
                          className="rounded-2xl bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      {project.liveDemoUrl ? (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-700 dark:hover:bg-slate-800 sm:w-auto"
                        >
                          {t("Projects.liveDemo")}
                        </a>
                      ) : null}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </motion.section>

        <motion.section
          id="experience"
          className="mt-20"
          variants={sectionMotion}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-lg shadow-slate-200/40 sm:p-10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/20">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-700">
                {t("Experience.label")}
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-100 sm:text-4xl">
                {t("Experience.title")}
              </h2>
              <p className="max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
                {t("Experience.description")}
              </p>
            </div>

            <div className="mt-10 space-y-10">
              <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/30 sm:pl-10 dark:border-slate-800 dark:bg-slate-950 dark:shadow-slate-950/20">
                <div className="absolute left-5 top-6 h-full w-px bg-slate-200 dark:bg-slate-700" />
                <div className="relative flex items-start gap-4">
                  <span className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-sky-700 text-sm font-semibold text-white">
                    1
                  </span>
                  <div className="w-full">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm uppercase tracking-[0.3em] text-sky-700">
                          {t("Experience.job1.company")}
                        </p>
                        <h3 className="mt-2 text-xl font-semibold text-slate-950 dark:text-slate-100">
                          {t("Experience.job1.role")}
                        </h3>
                      </div>
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        {t("Experience.job1.period")}
                      </p>
                    </div>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {[
                        "Next.js",
                        "React",
                        "TypeScript",
                        "WordPress",
                        "Supabase",
                        "Git",
                      ].map((item) => (
                        <span
                          key={item}
                          className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/30 sm:pl-10 dark:border-slate-800 dark:bg-slate-950 dark:shadow-slate-950/20">
                <div className="absolute left-5 top-6 h-full w-px bg-slate-200 dark:bg-slate-700" />
                <div className="relative flex items-start gap-4">
                  <span className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold text-white">
                    2
                  </span>
                  <div className="w-full">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm uppercase tracking-[0.3em] text-sky-700">
                          {t("Experience.job2.company")}
                        </p>
                        <h3 className="mt-2 text-xl font-semibold text-slate-950 dark:text-slate-100">
                          {t("Experience.job2.role")}
                        </h3>
                      </div>
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        {t("Experience.job2.period")}
                      </p>
                    </div>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {experienceSkills.map((item) => (
                        <span
                          key={item}
                          className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section
          id="education"
          className="mt-20"
          variants={sectionMotion}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-lg shadow-slate-200/40 sm:p-10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/20">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-700">
                {educationSection.label}
              </p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-100 sm:text-4xl">
                {educationSection.title}
              </h2>
              <p className="max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
                {educationSection.description}
              </p>
            </div>

            <div className="mt-10 space-y-10">
              {educationSection.items.map((item, index) => {
                const badgeClassName =
                  index % 2 === 0
                    ? "bg-sky-700 text-white"
                    : "bg-slate-700 text-white";

                return (
                  <div
                    key={`${item.title}-${item.period}`}
                    className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/30 sm:pl-10 dark:border-slate-800 dark:bg-slate-950 dark:shadow-slate-950/20"
                  >
                    <div className="absolute left-5 top-6 h-full w-px bg-slate-200 dark:bg-slate-700" />
                    <div className="relative flex items-start gap-4">
                      <span
                        className={`relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${badgeClassName}`}
                      >
                        {index + 1}
                      </span>
                      <div className="w-full">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <h3 className="text-xl font-semibold text-slate-950 dark:text-slate-100">
                            {item.title}
                          </h3>
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                            {item.period}
                          </p>
                        </div>
                        <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>

        <motion.section
          id="contact"
          className="mt-20"
          variants={sectionMotion}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-lg shadow-slate-200/40 sm:p-10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-slate-950/20">
            <div className="grid gap-10 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
              <div className="space-y-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm shadow-slate-200/30 dark:border-slate-800 dark:bg-slate-950 dark:shadow-slate-950/20">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-700">
                    {t("Contact.label")}
                  </p>
                  <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-100 sm:text-4xl">
                    {t("Contact.title")}
                  </h2>
                </div>
                <p className="text-base leading-7 text-slate-600 dark:text-slate-300">
                  {t("Contact.description")}
                </p>

                <div className="space-y-4">
                  <div className="rounded-3xl bg-white p-5 shadow-sm shadow-slate-200/30 dark:bg-slate-900 dark:shadow-slate-950/20">
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">
                      {t("Contact.email")}
                    </p>
                    <a
                      href="mailto:tr.souhir@gmail.com"
                      className="mt-2 block text-lg font-semibold text-slate-950 hover:text-sky-700 dark:text-slate-100"
                    >
                      tr.souhir@gmail.com
                    </a>
                  </div>

                  <div className="rounded-3xl bg-white p-5 shadow-sm shadow-slate-200/30 dark:bg-slate-900 dark:shadow-slate-950/20">
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-300">
                      {t("Contact.linkedin")}
                    </p>
                    <a
                      href="https://www.linkedin.com/in/souhir-zouari/"
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 block text-lg font-semibold text-slate-950 hover:text-sky-700 dark:text-slate-100"
                    >
                      linkedin.com/in/souhir-zouari/
                    </a>
                  </div>

                  <a
                    href={resumeFilePath}
                    download="CV_Souhir.pdf"
                    className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                  >
                    {t("Contact.downloadResume")}
                  </a>
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200/30 dark:bg-slate-950 dark:shadow-slate-950/20 sm:p-8">
                <form
                  className="space-y-6"
                  onSubmit={handleFormSubmit}
                  noValidate
                >
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      {t("Contact.form.name")}
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleFieldChange}
                      onInvalid={(event) => {
                        setFieldValidityMessage(event.currentTarget);
                      }}
                      onInput={(event) => {
                        event.currentTarget.setCustomValidity("");
                      }}
                      aria-invalid={Boolean(formErrors.name)}
                      aria-describedby={
                        formErrors.name ? "name-error" : undefined
                      }
                      className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                      placeholder={t("Contact.form.namePlaceholder")}
                    />
                    {formErrors.name ? (
                      <p
                        id="name-error"
                        className="mt-2 text-sm text-rose-600 dark:text-rose-300"
                        role="alert"
                      >
                        {formErrors.name}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      {t("Contact.form.email")}
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleFieldChange}
                      onInvalid={(event) => {
                        setFieldValidityMessage(event.currentTarget);
                      }}
                      onInput={(event) => {
                        event.currentTarget.setCustomValidity("");
                      }}
                      aria-invalid={Boolean(formErrors.email)}
                      aria-describedby={
                        formErrors.email ? "email-error" : undefined
                      }
                      className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                      placeholder={t("Contact.form.emailPlaceholder")}
                    />
                    {formErrors.email ? (
                      <p
                        id="email-error"
                        className="mt-2 text-sm text-rose-600 dark:text-rose-300"
                        role="alert"
                      >
                        {formErrors.email}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      {t("Contact.form.message")}
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      required
                      minLength={MIN_MESSAGE_LENGTH}
                      maxLength={MAX_MESSAGE_LENGTH}
                      value={formData.message}
                      onChange={handleFieldChange}
                      onInvalid={(event) => {
                        setFieldValidityMessage(event.currentTarget);
                      }}
                      onInput={(event) => {
                        event.currentTarget.setCustomValidity("");
                      }}
                      aria-invalid={Boolean(formErrors.message)}
                      aria-describedby={
                        formErrors.message ? "message-error" : undefined
                      }
                      className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                      placeholder={t("Contact.form.messagePlaceholder")}
                    />
                    {formErrors.message ? (
                      <p
                        id="message-error"
                        className="mt-2 text-sm text-rose-600 dark:text-rose-300"
                        role="alert"
                      >
                        {formErrors.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="company">Company</label>
                    <input
                      id="company"
                      name="company"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.company}
                      onChange={handleFieldChange}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex w-full items-center justify-center rounded-full bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-800"
                  >
                    {isSubmitting
                      ? t("Contact.form.sending")
                      : t("Contact.form.submit")}
                  </button>

                  {successMessage ? (
                    <p
                      className="text-sm text-sky-700 dark:text-sky-300"
                      role="status"
                      aria-live="polite"
                    >
                      {successMessage}
                    </p>
                  ) : null}

                  {errorMessage ? (
                    <p
                      className="text-sm text-rose-600 dark:text-rose-300"
                      role="alert"
                    >
                      {errorMessage}
                    </p>
                  ) : null}
                </form>
              </div>
            </div>
          </div>
        </motion.section>

        <footer className="mt-16 border-t border-slate-200/70 bg-white/90 py-10 text-slate-700 shadow-inner shadow-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:shadow-slate-950/20">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 sm:px-10 lg:px-16">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xl font-semibold tracking-tight text-slate-950 dark:text-slate-100">
                  Souhir Zouari
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {t("Footer.role")}
                </p>
              </div>
              <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                <a
                  href="mailto:tr.souhir@gmail.com"
                  className="transition hover:text-sky-700"
                >
                  {t("Footer.email")}
                </a>
                <a
                  href="https://www.linkedin.com/in/souhir-zouari/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-sky-700"
                >
                  {t("Footer.linkedin")}
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-200/70 pt-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between">
              <p>{t("Footer.copyright", { year: new Date().getFullYear() })}</p>
              <a
                href={resumeFilePath}
                download="CV_Souhir.pdf"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                {t("Footer.downloadResume")}
              </a>
            </div>
          </div>
        </footer>
      </div>
    </motion.main>
  );
}
