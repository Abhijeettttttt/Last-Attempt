import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getExamBySlug } from '../data/dataLoader';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { SyllabusSection } from '../components/SyllabusSection';
import { EligibilitySection } from '../components/EligibilitySection';
import { PassChanceIndicator } from '../components/PassChanceIndicator';
import { ResourcesSection } from '../components/ResourcesSection';
import { SkeletonLoader } from '../components/SkeletonLoader';
import type { Exam } from '../models/Exam';
import type { BreadcrumbItem } from '../models/BreadcrumbItem';

export function ExamDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchExam() {
      setLoading(true);
      setNotFound(false);

      if (!slug) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        const result = await getExamBySlug(slug);
        if (cancelled) return;

        if (result) {
          setExam(result);
        } else {
          setNotFound(true);
        }
      } catch (error) {
        console.error('[ExamDetailPage] Failed to load exam:', error);
        if (!cancelled) {
          setNotFound(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchExam();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="py-8">
        <SkeletonLoader variant="detail" />
      </div>
    );
  }

  if (notFound || !exam) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-4xl font-bold mb-4">404</h1>
        <p className="text-lg text-text/70 mb-6">Exam not found</p>
        <Link
          to="/"
          className="inline-block px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors duration-200"
        >
          Go Home
        </Link>
      </div>
    );
  }

  const levelPath = exam.level === 'national' ? '/national' : '/state';
  const levelLabel = exam.level === 'national' ? 'National Exams' : 'State Exams';

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: 'Home', path: '/', isActive: false },
    { label: levelLabel, path: levelPath, isActive: false },
    { label: exam.name, path: `/exam/${exam.slug}`, isActive: true },
  ];

  return (
    <div className="py-8 space-y-8">
      <BreadcrumbNav items={breadcrumbItems} />

      <header>
        <h1 className="text-3xl font-bold text-text">{exam.name}</h1>
        <p className="mt-2 text-text/70">
          {exam.conductingBody} &middot; {exam.category}
        </p>
        <p className="mt-4 text-text/80">{exam.description}</p>
      </header>

      <SyllabusSection syllabus={exam.syllabus} />
      <EligibilitySection eligibility={exam.eligibility} />
      <PassChanceIndicator passData={exam.passChance} />
      <ResourcesSection />
    </div>
  );
}
