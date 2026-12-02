"use client";

import type { ElementType } from "react";

import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  Check,
  Lightbulb,
  Linkedin,
  Mail,
  Megaphone,
  Package,
  Sparkles,
  Users,
  Workflow,
  X,
  Youtube,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { FaFacebook, FaInstagram, FaLinkedin, FaThreads } from "react-icons/fa6";

type FooterColumn = {
  title: string;
  icon: ElementType;
  color: string;
  links: { label: string; href: string }[];
  footerLink?: string;
  footerHref: string;
};

const footerColumns: FooterColumn[] = [
  {
    title: "SOLUTIONS",
    icon: Lightbulb,
    color: "text-[#4D8DFF]",
    links: [
      { label: "AI Business Assessment", href: "/solutions/ai-business-assessment" },
      { label: "AI Workforce", href: "/solutions/ai-workforce" },
      { label: "AI Automation", href: "/solutions/ai-automation" },
      { label: "AI Data & Research", href: "/solutions/ai-data-&-research" },
      { label: "AI Customer Operations", href: "/solutions/ai-customer-operations" },
    ],
    footerHref: "/solutions",
     footerLink: "View All ",
  },
  {
    title: "AI WORKFORCE",
    icon: Users,
    color: "text-[#45E6C0]",
    links: [
      { label: "What is an AI Workforce?", href: "/ai-workforce/what-is-an-ai-workforce" },
      { label: "what AI Worksforce?", href: "/ai-workforce/what-aiworksforce" },
      { label: "How It Works", href: "/ai-workforce/how-it-works" },
      { label: "Our AI Workflow", href: "/ai-workforce/our-ai-workFlow" },
      { label: "Case Studies", href: "/ai-workforce/case-studies" },
    ],
    footerHref: "/ai-workforce",
     footerLink: "View All",
  },
  {
    title: "AI AGENTS",
    icon: Workflow,
    color: "text-[#A66FFF]",
    links: [
      {   label: "AI Lead Qualification",
              href: "/ai-agents/lead-qualifiction-agent" },
      {  label: "AI Property Matching",
              href: "/ai-agents/property-maching-agent", },
      {  label: "Lead Capture Agent",
              href: "/ai-agents/lead-capture-agent" },
      { label: "AI Content Creation",
              href: "/ai-agents/content-creation-agent" },
      {  label: "AI  Follow-Up ",
              href: "/ai-agents/follow-up-agent", },
      {  label: "AI Calling Agent",
              href: "/ai-agents/calling-agent" },
    ],
    footerHref: "/explore-ai-agent",
    footerLink: "View All ",
  },
  {
    title: "PRODUCTS",
    icon: Package,
    color: "text-[#FF792E]",
    links: [
      { label: "AI Lead Engines", href: "/products/ai-lead-engines" },
      { label: "B2B Lead Engine", href: "/products/b2b-lead-engine" },
 { label: "Property Lead Engine", href: "https://property.ibigdata.in/" },
                { label: "Consultancy Lead Engine", href: "https://consult.ibigdata.in/admin" },
                { label: "Travel Lead Engine", href: "https://travel.ibigdata.in/admin" },
    ],
    footerHref: "/get-your-assessment",
     footerLink: "View All ",
  },
  {
    title: "AI DIGITAL\nMARKETING",
    icon: Megaphone,
    color: "text-[#F15CB2]",
    links: [
      { label: "AI SEO", href: "/ai-digital-marketing/ai-seo" },
      { label: "AI Content Marketing", href: "/ai-digital-marketing/ai-content-marketing" },
      { label: "AI Social Media", href: "/ai-digital-marketing/ai-social-media" },
      { label: "AI Backlink & Outreach", href: "/ai-digital-marketing/ai-backlink-&-outreach" },
      { label: "AI Advertising", href: "/ai-digital-marketing/ai-advertising-&-promotion" },
    ],
    footerHref: "/ai-digital-marketing",
     footerLink: "View All ",
  },
  {
    title: "RESOURCES",
    icon: BookOpen,
    color: "text-[#6FE69A]",
    links: [
      {
              label: "AI Use Cases",
              href: "/resources/ai-use-cases"
            },
            {
              label: "Case Studies",
              href: "/resources/case-studies",
            
            },
            {
              label: "AI Workforce Guides",
              href: "/resources/ai-workforce-guides"
            },
       {
              label: "AI Digital Marketing Guides",
              href: "/resources/ai-digital-marketing-guides"
            },
            {
              label: "Blog",
              href: "/resources/blog"
            },
            {
              label: "FAQs",
              href: "/resources/faqs"
            },
    ],
    footerHref: "/resources",
     footerLink: "View All ",
  },
  {
    title: "COMPANY",
    icon: Building2,
    color: "text-[#4D8DFF]",
    links: [
        {
              label: "About AIWorksForce",
              href: "/company/about-aiworksforce"
            },
            {
              label: "AI Delivery Centre",
              href: "/company/ai-delivery-centre"
            },
            {
              label: "How We Work",
              href: "/company/how-we-work"
            },
      { label: "Our Team", href: "/company/our-team" },
      { label: "Careers", href: "/company/careers" },
    
    ],
    footerHref: "/company/contact",
     footerLink: "Contact Us",
  },
];

function Benefit({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 text-[15px] leading-6 text-white/85">
      <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#187FF4] shadow-[0_0_14px_rgba(24,127,244,0.35)]">
        <Check
          className="h-[13px] w-[13px]"
          strokeWidth={3}
        />
      </span>

      <span>{children}</span>
    </li>
  );
}

function FooterColumn({
  title,
  icon: Icon,
  color,
  links,
  footerLink,
  footerHref,
}: FooterColumn) {
  return (
    <div
      className="
        min-w-0
        border-l
        border-white/[0.10]
        pl-5

        max-xl:[&:nth-child(5)]:border-l-0
        max-xl:[&:nth-child(5)]:pl-0

        max-lg:[&:nth-child(3)]:border-l-0
        max-lg:[&:nth-child(3)]:pl-0

        max-md:border-l-0
        max-md:pl-0
      "
    >
      {/* Column heading */}
      <div className="mb-5 flex min-h-[54px] items-start gap-3">
        <Icon
          className={`mt-0.5 h-[30px] w-[30px] shrink-0 ${color}`}
          strokeWidth={1.8}
        />

        <h3
          className={`whitespace-pre-line text-[15px] font-semibold leading-[1.25] tracking-[0.035em] ${color}`}
        >
          {title}
        </h3>
      </div>

      {/* Links */}
      <ul className="space-y-[13px]">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="text-[15px] font-normal leading-5 text-white/[0.84] transition-colors duration-200 hover:text-white"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      {/* View all */}
      {footerLink && (
        <Link
          href={footerHref}
          className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#A26FFF] transition-colors duration-200 hover:text-[#C09AFF]"
        >
          {footerLink}

          <ArrowRight
            className="h-[17px] w-[17px]"
            strokeWidth={2}
          />
        </Link>
      )}
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="relative w-full overflow-hidden bg-[#071426] text-white">

      {/* =========================================================
          UPPER CTA SECTION
      ========================================================= */}

      <section className="border-b border-[#1D4779]">
        <div className="mx-auto max-w-[1450px] px-5 py-7 sm:px-8  lg:px-12">
          <div
            className="
              grid
              min-w-0
              gap-10

              xl:grid-cols-[0.95fr_1.1fr_0.72fr]
              xl:items-center
            "
          >
            {/* =====================================================
                LEFT BRAND
            ====================================================== */}

            <div className="min-w-0">
              <img
                src="https://res.cloudinary.com/fvsobjbv/image/upload/v1792222286/aiworksforce-white.png"
                alt="AIWorksForce"
                className="h-auto w-[250px] max-w-full object-contain object-left sm:w-[280px]"
              />

              <p className="mt-4 max-w-[500px] text-[14px] font-normal leading-[1.55] text-white/90">
                We design, deploy and manage AI workforce solutions
                that help businesses grow faster, work smarter and
                achieve real results.
              </p>

              {/* Feature items */}
              <div
                className="
                  mt-4
                  grid
                  max-w-[560px]
                  grid-cols-1
                  gap-5

                  sm:grid-cols-3
                  sm:gap-0
                  sm:divide-x
                  sm:divide-white/[0.15]
                "
              >
                {/* AUTOMATE */}
                <div className="flex items-center gap-3 sm:pr-4">
                  <Zap
                    className="h-[31px] w-[31px] shrink-0 text-[#71B8FF]"
                    strokeWidth={2.2}
                  />

                  <span className="text-[14px] font-medium leading-5 text-white/90">
                    Automate
                    <br />
                    Work
                  </span>
                </div>

                {/* SCALE */}
                <div className="flex items-center gap-3 sm:px-4">
                  <BarChart3
                    className="h-[31px] w-[31px] shrink-0 text-[#71B8FF]"
                    strokeWidth={2}
                  />

                  <span className="text-[14px] font-medium leading-5 text-white/90">
                    Scale
                    <br />
                    Growth
                  </span>
                </div>

                {/* HUMAN + AI */}
                <div className="flex items-center gap-3 sm:pl-4">
                  <Users
                    className="h-[31px] w-[31px] shrink-0 text-[#71B8FF]"
                    strokeWidth={2}
                  />

                  <span className="text-[14px] font-medium leading-5 text-white/90">
                    Human Experts
                    <br />
                    + AI
                  </span>
                </div>
              </div>
            </div>

            {/* =====================================================
                CENTER CTA
            ====================================================== */}

            <div
              className="
                min-w-0
                border-l-0
                border-[#2D5D93]
                pl-0

                sm:border-l
                sm:pl-7

                xl:pl-12
              "
            >
              <p className="mb-2 text-[12px] font-medium uppercase tracking-[0.25em] text-[#8FB8EF]">
                Ready to transform your business?
              </p>

              <h2
                className="
                  max-w-[700px]
                  text-[30px]
                  font-bold
                  leading-[1.1]
                  tracking-[-0.035em]

                 
                 
                  
                "
              >
                Build Your{" "}
                <span className="text-[#24A8FF]">
                  AI Workforce
                </span>
                <br />
                Without Building an AI Team.
              </h2>

              <p className="mt-1 max-w-[640px] text-[14px] font-normal leading-5 text-white/75">
                Get expert guidance, a tailored roadmap and see how AI
                can work for your business.
              </p>

              <Link
                href="/get-your-assessment"
                className="
                  mt-3
                  inline-flex
                  min-h-[54px]
                  w-auto
                  max-w-full
                  items-center
                  justify-center
                  gap-3
                  rounded-[14px]
                  bg-gradient-to-r
                  from-[#119BEA]
                  to-[#4A38FF]
                  px-7
                  text-[17px]
                  font-semibold
                  text-white
                  shadow-[0_12px_35px_rgba(39,104,255,0.24)]
                  transition-all
                  duration-200
                  hover:-translate-y-0.5
                  hover:shadow-[0_16px_40px_rgba(39,104,255,0.34)]
                "
              >
                <span>Get AI Assessment</span>

                <ArrowRight
                  className="h-[21px] w-[21px] shrink-0"
                  strokeWidth={2}
                />
              </Link>
            </div>

            {/* =====================================================
                RIGHT BENEFIT CARD
            ====================================================== */}

            <div
              className="
                min-w-0
                rounded-[16px]
                border
                border-[#2D62A2]
                bg-[linear-gradient(145deg,rgba(11,36,68,0.62),rgba(12,29,55,0.45))]
                p-4
                shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_15px_45px_rgba(0,0,0,0.18)]

               
              "
            >
              <div className="flex items-start gap-4">
                <Sparkles
                  className="mt-0.5 h-[28px] w-[28px] shrink-0 text-[#A8C6FF]"
                  fill="currentColor"
                  strokeWidth={1.5}
                />

                <h3 className="text-[18px] font-semibold leading-6 text-white">
                  Smarter Teams.
                  <br />
                  Bigger Results.
                </h3>
              </div>

              <div className="my-5 h-px bg-[#31517B]" />

              <ul className="space-y-3">
                <Benefit>
                  Personalized consultation
                </Benefit>

                <Benefit>
                  Industry-specific recommendations
                </Benefit>

                <Benefit>
                  No commitment required
                </Benefit>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          NAVIGATION
      ========================================================= */}

      <section>
        <div className="mx-auto max-w-[1450px] px-5 py-8 sm:px-8 lg:px-12 xl:px-14">
          <div
            className="
              grid
              min-w-0
              grid-cols-1
              gap-x-6
              gap-y-10

              sm:grid-cols-2
              md:grid-cols-3
              lg:grid-cols-4
              xl:grid-cols-7
            "
          >
            {footerColumns.map((column) => (
              <FooterColumn
                key={column.title}
                {...column}
              />
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          COPYRIGHT + SOCIAL
      ========================================================= */}

      <section className="border-t border-[#1D4779]">
        <div className="mx-auto max-w-[1450px] px-5 sm:px-8 lg:px-12 xl:px-14">
          <div
            className="
              flex
              flex-col
              gap-5
              py-4

              lg:flex-row
              lg:items-center
              lg:justify-between
              lg:gap-6
            "
          >
            {/* COPYRIGHT */}
            <div
              className="
                flex
                flex-wrap
                items-center
                gap-x-5
                gap-y-3
                text-[14px]
                leading-5
                text-white/70
              "
            >
              <span>
                © 2026 AIWorksForce Intelligence Pvt. Ltd. All rights reserved.
              </span>

              <span className="hidden h-4 w-px bg-white/20 sm:block" />

              <Link
                href="/privacy-policy"
                className="transition-colors hover:text-white"
              >
                Privacy Policy
              </Link>

              <span className="hidden h-4 w-px bg-white/20 sm:block" />

              <Link
                href="/terms-and-conditions"
                className="transition-colors hover:text-white"
              >
                Terms &amp; Conditions
              </Link>

              <span className="hidden h-4 w-px bg-white/20 sm:block" />

              {/* <a
                href="/cookies"
                className="transition-colors hover:text-white"
              >
                Cookies
              </a> */}
            </div>

            {/* SOCIAL */}
            <div
              className="
                flex
                flex-wrap
                items-center
                gap-5
                text-white/75

                lg:justify-end
              "
            >
              <a
                href="https://www.linkedin.com/company/ai-worksforce-intelligence-pvt-ltd/?viewAsMember=true"
                aria-label="LinkedIn"
                className="transition-colors hover:text-white"
              >
                <FaLinkedin
                  className="h-5 w-5"
                  strokeWidth={2}
                />
              </a>

              <a
                href="https://www.instagram.com/aiworksforce/"
                aria-label="Instagram"
                className="transition-colors hover:text-white"
              >
                <FaInstagram
                  className="h-[19px] w-[19px]"
                  strokeWidth={1.8}
                />
              </a>

                  <a
                href="https://www.threads.com/@aiworksforce?hl=en"
                aria-label="Threads"
                className="transition-colors hover:text-white"
              >
                <FaThreads
                  className="h-5 w-5"
                  strokeWidth={1.8}
                />
              </a>
                   <a
                href="https://www.facebook.com/profile.php?id=61594833753932"
                aria-label="Facebook"
                className="transition-colors hover:text-white"
              >
                <FaFacebook
                  className="h-5 w-5"
                  strokeWidth={1.8}
                />
              </a>
             

              <span className="text-[14px] text-white/65">
                Made with AI + Human Expertise{" "}
                <span className="ml-1 text-[21px] text-[#8FB8FF]">
                  ♡
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          DECORATIVE BOTTOM AREA
      ========================================================= */}

      <div
        className="
          relative
          mx-auto
          h-[145px]
          max-w-[1450px]
          overflow-hidden
          px-5

          sm:h-[160px]
          sm:px-8

          lg:h-[125px]
          lg:px-12

          xl:px-14
        "
      >
        {/* LEFT WAVE 1 */}
        <div
          className="
            absolute
            -bottom-[125px]
            -left-[15%]
            h-[200px]
            w-[100%]
            rotate-[7deg]
            rounded-[50%]
            border
            border-[#1D5795]/70

            sm:-left-[5%]
            sm:w-[78%]
          "
        />

        {/* LEFT WAVE 2 */}
        <div
          className="
            absolute
            -bottom-[145px]
            -left-[18%]
            h-[220px]
            w-[105%]
            rotate-[7deg]
            rounded-[50%]
            border
            border-[#17477D]/60

            sm:-left-[7%]
            sm:w-[82%]
          "
        />

        {/* LEFT WAVE 3 */}
        <div
          className="
            absolute
            -bottom-[165px]
            -left-[20%]
            h-[245px]
            w-[110%]
            rotate-[7deg]
            rounded-[50%]
            border
            border-[#123B6D]/50

            sm:-left-[10%]
            sm:w-[86%]
          "
        />

        {/* =====================================================
            DIGITAL GLOBE
        ====================================================== */}

        <div
          className="
            absolute
            -bottom-[265px]
            -right-[170px]
            h-[390px]
            w-[390px]
            rounded-full
            border
            border-[#1A61A8]/75
            shadow-[0_0_70px_rgba(17,106,215,0.12)]

            sm:-bottom-[270px]
            sm:-right-[55px]
            sm:h-[440px]
            sm:w-[440px]
          "
        >
          <div className="absolute inset-7 rounded-full border border-[#174E89]/70" />

          <div className="absolute inset-16 rounded-full border border-[#174E89]/50" />

          <div className="absolute left-[12%] right-[12%] top-[45%] h-[60px] rounded-[50%] border border-[#18518D]/50" />

          <div className="absolute left-[18%] right-[18%] top-[50%] h-[110px] rounded-[50%] border border-[#18518D]/40" />

          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#318EFF] shadow-[0_0_30px_10px_rgba(49,142,255,0.25)]" />
        </div>

        {/* =====================================================
            LEFT BOTTOM TEXT
        ====================================================== */}

        <div
          className="
            absolute
            bottom-4
            left-5
            max-w-[280px]
            text-[10px]
            font-medium
            uppercase
            leading-5
            tracking-[0.22em]
            text-[#91B5E8]

            sm:left-8
            sm:max-w-none
            sm:text-[11px]
            sm:tracking-[0.30em]

            lg:left-12

            xl:left-14
          "
        >
          A more productive, intelligent tomorrow.
        </div>

        {/* =====================================================
            RIGHT BOTTOM TEXT
        ====================================================== */}

        <div
          className="
            absolute
            bottom-5
            right-5
            hidden
            text-[11px]
            font-medium
            uppercase
            leading-5
            tracking-[0.25em]
            text-[#91B5E8]

            sm:block
            lg:right-12
            xl:right-14
          "
        >
          <div>PEOPLE</div>
          <div>AI</div>
          <div>POSSIBILITIES</div>

          <div className="mt-2 h-px w-12 bg-[#5D91D0]" />
        </div>
      </div>
    </footer>
  );
}