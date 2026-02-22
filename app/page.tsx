'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import {
  FiEdit3,
  FiImage,
  FiArchive,
  FiSettings,
  FiDownload,
  FiCopy,
  FiSave,
  FiSearch,
  FiPlus,
  FiX,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiLoader,
  FiGrid,
  FiList,
  FiRefreshCw,
  FiExternalLink,
  FiHash,
  FiTarget,
  FiBookOpen,
  FiTrendingUp,
  FiType,
  FiFileText,
  FiZap,
  FiEye,
  FiTrash2,
  FiActivity
} from 'react-icons/fi'

// ===== CONSTANTS =====
const MANAGER_AGENT_ID = '699adeca6d8e07bd9c6d1072'
const GRAPHICS_AGENT_ID = '699adecb81cd1b955343e57e'

// ===== TYPES =====
interface KeywordItem {
  keyword: string
  volume: number
}

interface KeywordDensity {
  primary_density: string
  secondary_density: string
}

interface KeywordAnalysis {
  primary_keywords: KeywordItem[]
  secondary_keywords: KeywordItem[]
  keyword_density: KeywordDensity
}

interface HeadingSection {
  heading: string
  content: string
}

interface HeadingStructure {
  h1: string
  sections: HeadingSection[]
}

interface ManagerResult {
  content_type?: string
  title?: string
  content?: string
  meta_description?: string
  seo_score?: number
  readability_score?: number
  keyword_analysis?: KeywordAnalysis
  heading_structure?: HeadingStructure
  recommendations?: string[]
  word_count?: number
  brand_voice_check?: string
  quality_assessment?: string
  cta?: string
  hashtags?: string[]
}

interface GraphicsResult {
  image_description?: string
  style_applied?: string
  dimensions_target?: string
  content_alignment?: string
  visual_elements?: string[]
  color_palette?: string[]
  usage_recommendations?: string
}

interface ContentBrief {
  contentType: string
  topic: string
  keywords: string[]
  brandVoice: string
  tone: string
  wordCountMin: number
  wordCountMax: number
}

interface LibraryItem {
  id: string
  brief: ContentBrief
  content: ManagerResult
  graphics: GraphicsResult | null
  graphicsImages: string[]
  createdAt: string
}

interface BrandSettings {
  brandVoice: string
  toneAdjectives: string[]
  defaultContentType: string
  preferredKeywordCount: number
  targetWordMin: number
  targetWordMax: number
}

type ScreenType = 'studio' | 'review' | 'library' | 'settings'

// ===== SAMPLE DATA =====
const SAMPLE_CONTENT: ManagerResult = {
  content_type: 'Blog Post',
  title: '10 Proven Strategies to Boost Your SaaS Conversion Rate in 2025',
  content: '## Introduction\n\nIn the competitive SaaS landscape, conversion rate optimization (CRO) is the difference between scaling profitably and burning through runway. This comprehensive guide covers 10 battle-tested strategies that top SaaS companies use to convert more visitors into paying customers.\n\n## 1. Optimize Your Pricing Page\n\nYour pricing page is where decisions happen. Make it crystal clear what each tier offers. Use comparison tables, highlight the most popular plan, and always include a free trial CTA.\n\n## 2. Implement Progressive Onboarding\n\nDon\'t overwhelm new users. Guide them through your product step-by-step, celebrating small wins along the way.\n\n## 3. Use Social Proof Strategically\n\nShowcase customer testimonials, case studies, and usage statistics prominently throughout your funnel.\n\n## 4. A/B Test Your CTAs\n\nTest button colors, copy, placement, and urgency. Even small changes can yield significant improvements.\n\n## 5. Reduce Friction in Signup\n\nEvery field you remove from your signup form increases conversions. Start with just an email address.\n\n## 6. Personalize the Experience\n\nUse behavioral data to serve relevant content and product recommendations.\n\n## 7. Invest in Content Marketing\n\nHigh-quality educational content builds trust and attracts qualified leads organically.\n\n## 8. Leverage Exit-Intent Popups\n\nCapture leaving visitors with targeted offers or content upgrades.\n\n## 9. Speed Up Your Site\n\nEvery second of load time costs conversions. Optimize images, use CDNs, and minimize JavaScript.\n\n## 10. Build a Community\n\nCreate spaces where users can connect, share tips, and advocate for your product.',
  meta_description: 'Discover 10 proven SaaS conversion rate optimization strategies for 2025. Learn how to turn more visitors into paying customers with actionable tactics.',
  seo_score: 87,
  readability_score: 82,
  keyword_analysis: {
    primary_keywords: [
      { keyword: 'SaaS conversion rate', volume: 2400 },
      { keyword: 'conversion optimization', volume: 3100 },
      { keyword: 'SaaS growth', volume: 1800 }
    ],
    secondary_keywords: [
      { keyword: 'pricing page optimization', volume: 720 },
      { keyword: 'onboarding best practices', volume: 590 },
      { keyword: 'A/B testing SaaS', volume: 440 }
    ],
    keyword_density: {
      primary_density: '2.3%',
      secondary_density: '1.1%'
    }
  },
  heading_structure: {
    h1: '10 Proven Strategies to Boost Your SaaS Conversion Rate in 2025',
    sections: [
      { heading: 'Introduction', content: 'Overview of SaaS CRO importance' },
      { heading: 'Optimize Your Pricing Page', content: 'Pricing page best practices' },
      { heading: 'Implement Progressive Onboarding', content: 'Step-by-step user guidance' },
      { heading: 'Use Social Proof Strategically', content: 'Testimonials and case studies' },
      { heading: 'A/B Test Your CTAs', content: 'CTA optimization techniques' },
      { heading: 'Reduce Friction in Signup', content: 'Form optimization' }
    ]
  },
  recommendations: [
    'Add internal links to related SaaS marketing articles',
    'Include a downloadable CRO checklist as a lead magnet',
    'Add schema markup for FAQ sections',
    'Consider adding video content for higher engagement',
    'Update meta description to include year for freshness signals'
  ],
  word_count: 1850,
  brand_voice_check: 'Content aligns with professional yet approachable brand voice. Tone is educational and actionable.',
  quality_assessment: 'High-quality content with strong structure, clear actionable advice, and good keyword integration. Readability is excellent for the target B2B audience.',
  cta: 'Start your free 14-day trial and see your conversion rates climb.',
  hashtags: ['#SaaS', '#ConversionOptimization', '#GrowthHacking', '#B2BMarketing', '#StartupGrowth']
}

const SAMPLE_GRAPHICS: GraphicsResult = {
  image_description: 'A modern, clean hero image featuring an upward-trending graph overlaid on a purple gradient background with abstract geometric shapes representing growth and optimization.',
  style_applied: 'Modern minimalist with gradient accents',
  dimensions_target: '1200x630',
  content_alignment: 'Aligned with SaaS conversion theme - uses upward arrows and growth metaphors',
  visual_elements: ['Gradient background', 'Growth chart', 'Abstract shapes', 'Brand typography', 'CTA overlay'],
  color_palette: ['#7C3AED', '#A855F7', '#C084FC', '#1E1B4B', '#FFFFFF'],
  usage_recommendations: 'Best suited for blog hero placement and social media sharing. The 1200x630 dimensions are optimized for Open Graph and Twitter Card previews.'
}

const SAMPLE_IMAGE_URL = 'https://placehold.co/1200x630/7C3AED/FFFFFF?text=Blog+Hero+Image'

const DEFAULT_BRAND_SETTINGS: BrandSettings = {
  brandVoice: '',
  toneAdjectives: [],
  defaultContentType: 'blog',
  preferredKeywordCount: 3,
  targetWordMin: 800,
  targetWordMax: 2000
}

const DEFAULT_BRIEF: ContentBrief = {
  contentType: 'blog',
  topic: '',
  keywords: [],
  brandVoice: '',
  tone: 'professional',
  wordCountMin: 800,
  wordCountMax: 2000
}

// ===== HELPERS =====
function parseAgentResult(rawResult: unknown): Record<string, unknown> {
  if (!rawResult) return {}
  if (typeof rawResult === 'string') {
    try {
      return JSON.parse(rawResult)
    } catch {
      return { text: rawResult }
    }
  }
  if (typeof rawResult === 'object') return rawResult as Record<string, unknown>
  return {}
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-500'
}

function getScoreBg(score: number): string {
  if (score >= 80) return 'bg-green-100 border-green-300'
  if (score >= 60) return 'bg-yellow-100 border-yellow-300'
  return 'bg-red-100 border-red-300'
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

// ===== GENERATION STAGES =====
const GENERATION_STAGES = [
  'Analyzing SEO landscape...',
  'Researching target keywords...',
  'Crafting content structure...',
  'Writing optimized content...',
  'Applying brand voice...',
  'Finalizing quality checks...'
]

// ===== ERROR BOUNDARY =====
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ===== SUB-COMPONENTS =====

function ScoreCircle({ score, label, size = 'lg' }: { score: number; label: string; size?: 'sm' | 'lg' }) {
  const radius = size === 'lg' ? 40 : 24
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const svgSize = size === 'lg' ? 100 : 60

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: svgSize, height: svgSize }}>
        <svg width={svgSize} height={svgSize} className="transform -rotate-90">
          <circle cx={svgSize / 2} cy={svgSize / 2} r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth={size === 'lg' ? 6 : 4} />
          <circle cx={svgSize / 2} cy={svgSize / 2} r={radius} fill="none" stroke={score >= 80 ? '#16a34a' : score >= 60 ? '#ca8a04' : '#dc2626'} strokeWidth={size === 'lg' ? 6 : 4} strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${size === 'lg' ? 'text-xl' : 'text-sm'} ${getScoreColor(score)}`}>{score}</span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground font-medium">{label}</span>
    </div>
  )
}

function KeywordTag({ keyword, onRemove }: { keyword: string; onRemove?: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
      <FiHash className="w-3 h-3" />
      {keyword}
      {onRemove && (
        <button onClick={onRemove} className="ml-0.5 hover:text-destructive transition-colors">
          <FiX className="w-3 h-3" />
        </button>
      )}
    </span>
  )
}

function ContentTypeButton({ type, icon, label, active, onClick }: { type: string; icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${active ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}>
      {icon}
      {label}
    </button>
  )
}

function NavItem({ icon, label, active, onClick, collapsed }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void; collapsed: boolean }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${active ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`} title={collapsed ? label : undefined}>
      <span className="flex-shrink-0">{icon}</span>
      {!collapsed && <span>{label}</span>}
    </button>
  )
}

function DimensionPreset({ label, dims, active, onClick }: { label: string; dims: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-start px-3 py-2 rounded-lg text-left text-xs transition-all duration-200 border ${active ? 'bg-primary/10 border-primary text-primary' : 'bg-card border-border hover:border-primary/40'}`}>
      <span className="font-medium">{label}</span>
      <span className="text-muted-foreground">{dims}</span>
    </button>
  )
}

// ===== MAIN PAGE =====
export default function Page() {
  // Navigation
  const [activeScreen, setActiveScreen] = useState<ScreenType>('studio')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Content Brief
  const [contentBrief, setContentBrief] = useState<ContentBrief>({ ...DEFAULT_BRIEF })
  const [keywordInput, setKeywordInput] = useState('')

  // Generated content
  const [generatedContent, setGeneratedContent] = useState<ManagerResult | null>(null)
  const [generatedGraphics, setGeneratedGraphics] = useState<GraphicsResult | null>(null)
  const [graphicsImages, setGraphicsImages] = useState<string[]>([])

  // Loading states
  const [isGeneratingContent, setIsGeneratingContent] = useState(false)
  const [isGeneratingGraphics, setIsGeneratingGraphics] = useState(false)
  const [generationStage, setGenerationStage] = useState('')
  const [generationProgress, setGenerationProgress] = useState(0)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Status messages
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null)
  const [copyStatus, setCopyStatus] = useState(false)

  // Graphics config
  const [selectedDimension, setSelectedDimension] = useState('blog-hero')
  const [styleDirection, setStyleDirection] = useState('')

  // Library
  const [contentLibrary, setContentLibrary] = useState<LibraryItem[]>([])
  const [libraryView, setLibraryView] = useState<'grid' | 'list'>('grid')
  const [librarySearch, setLibrarySearch] = useState('')
  const [libraryFilter, setLibraryFilter] = useState('all')
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<LibraryItem | null>(null)

  // Brand Settings
  const [brandSettings, setBrandSettings] = useState<BrandSettings>({ ...DEFAULT_BRAND_SETTINGS })
  const [toneAdjectiveInput, setToneAdjectiveInput] = useState('')
  const [settingsSaved, setSettingsSaved] = useState(false)

  // Stage animation ref
  const stageIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedLibrary = localStorage.getItem('mcc_content_library')
      if (savedLibrary) {
        setContentLibrary(JSON.parse(savedLibrary))
      }
    } catch { /* ignore */ }
    try {
      const savedSettings = localStorage.getItem('mcc_brand_settings')
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings)
        setBrandSettings(parsed)
        setContentBrief(prev => ({
          ...prev,
          brandVoice: parsed.brandVoice || '',
          wordCountMin: parsed.targetWordMin || 800,
          wordCountMax: parsed.targetWordMax || 2000,
          contentType: parsed.defaultContentType || 'blog'
        }))
      }
    } catch { /* ignore */ }
  }, [])

  // Save library to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('mcc_content_library', JSON.stringify(contentLibrary))
    } catch { /* ignore */ }
  }, [contentLibrary])

  // Clear status messages after delay
  useEffect(() => {
    if (statusMessage) {
      const timer = setTimeout(() => setStatusMessage(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [statusMessage])

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (stageIntervalRef.current) clearInterval(stageIntervalRef.current)
    }
  }, [])

  // Generation stage animation
  const startStageAnimation = useCallback(() => {
    let stageIdx = 0
    setGenerationStage(GENERATION_STAGES[0])
    setGenerationProgress(5)
    stageIntervalRef.current = setInterval(() => {
      stageIdx += 1
      if (stageIdx < GENERATION_STAGES.length) {
        setGenerationStage(GENERATION_STAGES[stageIdx])
        setGenerationProgress(Math.min(90, (stageIdx / GENERATION_STAGES.length) * 100))
      }
    }, 4000)
  }, [])

  const stopStageAnimation = useCallback(() => {
    if (stageIntervalRef.current) {
      clearInterval(stageIntervalRef.current)
      stageIntervalRef.current = null
    }
    setGenerationProgress(100)
    setGenerationStage('Complete!')
  }, [])

  // Add keyword
  const addKeyword = useCallback(() => {
    const trimmed = keywordInput.trim()
    if (trimmed && !contentBrief.keywords.includes(trimmed)) {
      setContentBrief(prev => ({ ...prev, keywords: [...prev.keywords, trimmed] }))
      setKeywordInput('')
    }
  }, [keywordInput, contentBrief.keywords])

  // Remove keyword
  const removeKeyword = useCallback((kw: string) => {
    setContentBrief(prev => ({ ...prev, keywords: prev.keywords.filter(k => k !== kw) }))
  }, [])

  // Generate content
  const handleGenerateContent = useCallback(async () => {
    if (!contentBrief.topic.trim()) {
      setStatusMessage({ text: 'Please enter a topic before generating content.', type: 'error' })
      return
    }

    setIsGeneratingContent(true)
    setActiveAgentId(MANAGER_AGENT_ID)
    setStatusMessage(null)
    startStageAnimation()

    const contentTypeLabel = contentBrief.contentType === 'blog' ? 'Blog Post' : contentBrief.contentType === 'social' ? 'Social Media Post' : contentBrief.contentType === 'email' ? 'Email Campaign' : 'Ad Copy'

    const prompt = `Content Brief:
- Content Type: ${contentTypeLabel}
- Topic: ${contentBrief.topic}
- Target Keywords: ${contentBrief.keywords.length > 0 ? contentBrief.keywords.join(', ') : 'No specific keywords - please suggest appropriate ones'}
- Brand Voice: ${contentBrief.brandVoice || 'Professional and engaging'}
- Tone: ${contentBrief.tone}
- Target Word Count: ${contentBrief.wordCountMin}-${contentBrief.wordCountMax}

Please analyze the SEO landscape for this topic, research keywords, and produce a complete ${contentTypeLabel} with SEO optimization, proper heading structure, meta description, and keyword integration. Maintain the specified brand voice throughout.`

    try {
      const result: AIAgentResponse = await callAIAgent(prompt, MANAGER_AGENT_ID)
      stopStageAnimation()

      if (result.success) {
        const data = parseAgentResult(result?.response?.result)
        setGeneratedContent(data as ManagerResult)
        setActiveScreen('review')
        setStatusMessage({ text: 'Content generated successfully!', type: 'success' })
      } else {
        setStatusMessage({ text: result?.error || 'Failed to generate content. Please try again.', type: 'error' })
      }
    } catch (err) {
      stopStageAnimation()
      setStatusMessage({ text: 'An error occurred while generating content.', type: 'error' })
    } finally {
      setIsGeneratingContent(false)
      setActiveAgentId(null)
    }
  }, [contentBrief, startStageAnimation, stopStageAnimation])

  // Generate graphics
  const handleGenerateGraphics = useCallback(async () => {
    const content = showSampleData ? SAMPLE_CONTENT : generatedContent
    if (!content) {
      setStatusMessage({ text: 'Generate content first before creating graphics.', type: 'error' })
      return
    }

    setIsGeneratingGraphics(true)
    setActiveAgentId(GRAPHICS_AGENT_ID)

    const dimensionMap: Record<string, { label: string; dims: string }> = {
      'blog-hero': { label: 'Blog Hero', dims: '1200x630' },
      'social-post': { label: 'Social Post', dims: '1080x1080' },
      'email-banner': { label: 'Email Banner', dims: '600x200' },
      'ad-creative': { label: 'Ad Creative', dims: '1200x628' }
    }

    const dimInfo = dimensionMap[selectedDimension] || dimensionMap['blog-hero']

    const prompt = `Create a marketing visual for the following content:
- Content Type: ${content?.content_type || 'Blog Post'}
- Title: ${content?.title || 'Marketing Content'}
- Key Theme: ${content?.meta_description || content?.title || 'Marketing visual'}
- Graphic Type: ${dimInfo.label} (${dimInfo.dims})
- Style Direction: ${styleDirection || 'Modern and professional'}
- Brand Context: ${contentBrief.brandVoice || 'Professional brand voice'}

Generate a professional, on-brand marketing visual that complements this content.`

    try {
      const result: AIAgentResponse = await callAIAgent(prompt, GRAPHICS_AGENT_ID)

      if (result.success) {
        const data = parseAgentResult(result?.response?.result)
        setGeneratedGraphics(data as GraphicsResult)

        const artifacts = result?.module_outputs?.artifact_files
        if (Array.isArray(artifacts) && artifacts.length > 0) {
          const urls = artifacts.map(a => a?.file_url).filter((u): u is string => !!u)
          setGraphicsImages(urls)
        }
        setStatusMessage({ text: 'Graphics generated successfully!', type: 'success' })
      } else {
        setStatusMessage({ text: result?.error || 'Failed to generate graphics.', type: 'error' })
      }
    } catch {
      setStatusMessage({ text: 'An error occurred while generating graphics.', type: 'error' })
    } finally {
      setIsGeneratingGraphics(false)
      setActiveAgentId(null)
    }
  }, [generatedContent, showSampleData, selectedDimension, styleDirection, contentBrief.brandVoice])

  // Copy content
  const handleCopyContent = useCallback(async () => {
    const content = showSampleData ? SAMPLE_CONTENT : generatedContent
    if (!content) return
    const text = `${content?.title || ''}\n\n${content?.content || ''}\n\n${content?.cta || ''}`
    const success = await copyToClipboard(text)
    if (success) {
      setCopyStatus(true)
      setTimeout(() => setCopyStatus(false), 2000)
    }
  }, [generatedContent, showSampleData])

  // Save to library
  const handleSaveToLibrary = useCallback(() => {
    const content = showSampleData ? SAMPLE_CONTENT : generatedContent
    if (!content) return
    const graphics = showSampleData ? SAMPLE_GRAPHICS : generatedGraphics
    const images = showSampleData ? [SAMPLE_IMAGE_URL] : graphicsImages

    const item: LibraryItem = {
      id: generateId(),
      brief: { ...contentBrief },
      content: { ...content },
      graphics: graphics ? { ...graphics } : null,
      graphicsImages: [...images],
      createdAt: new Date().toISOString()
    }

    setContentLibrary(prev => [item, ...prev])
    setStatusMessage({ text: 'Content saved to library!', type: 'success' })
  }, [generatedContent, generatedGraphics, graphicsImages, contentBrief, showSampleData])

  // Save brand settings
  const handleSaveSettings = useCallback(() => {
    try {
      localStorage.setItem('mcc_brand_settings', JSON.stringify(brandSettings))
      setSettingsSaved(true)
      setTimeout(() => setSettingsSaved(false), 3000)
      setContentBrief(prev => ({
        ...prev,
        brandVoice: brandSettings.brandVoice,
        wordCountMin: brandSettings.targetWordMin,
        wordCountMax: brandSettings.targetWordMax,
        contentType: brandSettings.defaultContentType
      }))
    } catch { /* ignore */ }
  }, [brandSettings])

  // Delete library item
  const handleDeleteLibraryItem = useCallback((id: string) => {
    setContentLibrary(prev => prev.filter(item => item.id !== id))
    setSelectedLibraryItem(null)
  }, [])

  // Filtered library items
  const filteredLibrary = contentLibrary.filter(item => {
    const matchesSearch = !librarySearch || (item.content?.title || '').toLowerCase().includes(librarySearch.toLowerCase()) || (item.content?.content || '').toLowerCase().includes(librarySearch.toLowerCase())
    const matchesFilter = libraryFilter === 'all' || item.brief?.contentType === libraryFilter
    return matchesSearch && matchesFilter
  })

  // Determine what content to show
  const displayContent = showSampleData ? SAMPLE_CONTENT : generatedContent
  const displayGraphics = showSampleData ? SAMPLE_GRAPHICS : generatedGraphics
  const displayImages = showSampleData ? [SAMPLE_IMAGE_URL] : graphicsImages

  // ===== RENDER =====
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <aside className={`${sidebarCollapsed ? 'w-16' : 'w-60'} flex-shrink-0 border-r border-border bg-card flex flex-col transition-all duration-300`}>
          {/* Logo */}
          <div className={`p-4 border-b border-border flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3'}`}>
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <FiZap className="w-4 h-4 text-primary-foreground" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <h1 className="text-sm font-bold tracking-tight truncate">Marketing</h1>
                <p className="text-xs text-muted-foreground truncate">Command Center</p>
              </div>
            )}
          </div>

          {/* Nav Items */}
          <nav className="flex-1 p-3 space-y-1">
            <NavItem icon={<FiEdit3 className="w-4 h-4" />} label="Content Studio" active={activeScreen === 'studio'} onClick={() => setActiveScreen('studio')} collapsed={sidebarCollapsed} />
            <NavItem icon={<FiEye className="w-4 h-4" />} label="Content Review" active={activeScreen === 'review'} onClick={() => setActiveScreen('review')} collapsed={sidebarCollapsed} />
            <NavItem icon={<FiArchive className="w-4 h-4" />} label="Content Library" active={activeScreen === 'library'} onClick={() => setActiveScreen('library')} collapsed={sidebarCollapsed} />
            <NavItem icon={<FiSettings className="w-4 h-4" />} label="Brand Settings" active={activeScreen === 'settings'} onClick={() => setActiveScreen('settings')} collapsed={sidebarCollapsed} />
          </nav>

          {/* Agent Status */}
          {!sidebarCollapsed && (
            <div className="p-3 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Agents</p>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === MANAGER_AGENT_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="truncate text-muted-foreground">Marketing Manager</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === MANAGER_AGENT_ID ? 'bg-green-500/60 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="truncate text-muted-foreground">SEO Analyst (sub)</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === MANAGER_AGENT_ID ? 'bg-green-500/60 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="truncate text-muted-foreground">Content Writer (sub)</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === GRAPHICS_AGENT_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="truncate text-muted-foreground">Graphics Generator</span>
                </div>
              </div>
            </div>
          )}

          {/* Collapse Toggle */}
          <div className="p-3 border-t border-border">
            <button onClick={() => setSidebarCollapsed(prev => !prev)} className="w-full flex items-center justify-center py-1.5 rounded-lg text-muted-foreground hover:bg-secondary transition-colors">
              {sidebarCollapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <header className="h-14 border-b border-border bg-card flex items-center justify-between px-6 flex-shrink-0">
            <div className="flex items-center gap-3">
              <h2 className="text-sm font-semibold">
                {activeScreen === 'studio' && 'Content Studio'}
                {activeScreen === 'review' && 'Content Review & Graphics'}
                {activeScreen === 'library' && 'Content Library'}
                {activeScreen === 'settings' && 'Brand Settings'}
              </h2>
              {activeAgentId && (
                <Badge variant="secondary" className="text-xs gap-1">
                  <FiActivity className="w-3 h-3 animate-pulse" />
                  Agent active
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3">
              {statusMessage && (
                <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusMessage.type === 'success' ? 'bg-green-100 text-green-700' : statusMessage.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                  {statusMessage.text}
                </span>
              )}
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
                <Switch id="sample-toggle" checked={showSampleData} onCheckedChange={setShowSampleData} />
              </div>
            </div>
          </header>

          {/* Screen Content */}
          <ScrollArea className="flex-1">
            <div className="p-6">
              {/* ===== CONTENT STUDIO ===== */}
              {activeScreen === 'studio' && (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  {/* Left: Brief Form (3 cols) */}
                  <div className="lg:col-span-3 space-y-6">
                    <Card className="shadow-md">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <FiEdit3 className="w-5 h-5 text-primary" />
                          Content Brief
                        </CardTitle>
                        <CardDescription>Define your content requirements and let AI handle the rest.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-5">
                        {/* Content Type */}
                        <div className="space-y-2">
                          <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Content Type</Label>
                          <div className="flex flex-wrap gap-2">
                            <ContentTypeButton type="blog" icon={<FiBookOpen className="w-4 h-4" />} label="Blog" active={contentBrief.contentType === 'blog'} onClick={() => setContentBrief(prev => ({ ...prev, contentType: 'blog' }))} />
                            <ContentTypeButton type="social" icon={<FiHash className="w-4 h-4" />} label="Social" active={contentBrief.contentType === 'social'} onClick={() => setContentBrief(prev => ({ ...prev, contentType: 'social' }))} />
                            <ContentTypeButton type="email" icon={<FiFileText className="w-4 h-4" />} label="Email" active={contentBrief.contentType === 'email'} onClick={() => setContentBrief(prev => ({ ...prev, contentType: 'email' }))} />
                            <ContentTypeButton type="ad" icon={<FiTarget className="w-4 h-4" />} label="Ad Copy" active={contentBrief.contentType === 'ad'} onClick={() => setContentBrief(prev => ({ ...prev, contentType: 'ad' }))} />
                          </div>
                        </div>

                        {/* Topic */}
                        <div className="space-y-2">
                          <Label htmlFor="topic" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Topic</Label>
                          <Input id="topic" placeholder="e.g., 10 Strategies to Boost SaaS Conversion Rates" value={showSampleData ? '10 Strategies to Boost SaaS Conversion Rates' : contentBrief.topic} onChange={(e) => setContentBrief(prev => ({ ...prev, topic: e.target.value }))} disabled={showSampleData} />
                        </div>

                        {/* Keywords */}
                        <div className="space-y-2">
                          <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Target Keywords</Label>
                          <div className="flex gap-2">
                            <Input placeholder="Type a keyword and press Enter" value={showSampleData ? '' : keywordInput} onChange={(e) => setKeywordInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addKeyword() } }} disabled={showSampleData} />
                            <Button variant="outline" size="sm" onClick={addKeyword} disabled={showSampleData}>
                              <FiPlus className="w-4 h-4" />
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {showSampleData ? (
                              <>
                                <KeywordTag keyword="SaaS conversion rate" />
                                <KeywordTag keyword="conversion optimization" />
                                <KeywordTag keyword="SaaS growth" />
                              </>
                            ) : (
                              contentBrief.keywords.map(kw => (
                                <KeywordTag key={kw} keyword={kw} onRemove={() => removeKeyword(kw)} />
                              ))
                            )}
                          </div>
                        </div>

                        {/* Brand Voice */}
                        <div className="space-y-2">
                          <Label htmlFor="brand-voice" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Brand Voice</Label>
                          <Textarea id="brand-voice" placeholder="Describe your brand voice, e.g., Professional yet approachable, data-driven, empowering..." value={showSampleData ? 'Professional yet approachable, data-driven insights, actionable advice' : contentBrief.brandVoice} onChange={(e) => setContentBrief(prev => ({ ...prev, brandVoice: e.target.value }))} rows={3} disabled={showSampleData} />
                        </div>

                        {/* Tone */}
                        <div className="space-y-2">
                          <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Tone</Label>
                          <Select value={showSampleData ? 'professional' : contentBrief.tone} onValueChange={(val) => setContentBrief(prev => ({ ...prev, tone: val }))} disabled={showSampleData}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select tone" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="professional">Professional</SelectItem>
                              <SelectItem value="casual">Casual</SelectItem>
                              <SelectItem value="playful">Playful</SelectItem>
                              <SelectItem value="authoritative">Authoritative</SelectItem>
                              <SelectItem value="friendly">Friendly</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Word Count */}
                        <div className="space-y-2">
                          <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Target Word Count</Label>
                          <div className="flex items-center gap-3">
                            <Input type="number" value={showSampleData ? 800 : contentBrief.wordCountMin} onChange={(e) => setContentBrief(prev => ({ ...prev, wordCountMin: parseInt(e.target.value) || 0 }))} className="w-28" disabled={showSampleData} />
                            <span className="text-sm text-muted-foreground">to</span>
                            <Input type="number" value={showSampleData ? 2000 : contentBrief.wordCountMax} onChange={(e) => setContentBrief(prev => ({ ...prev, wordCountMax: parseInt(e.target.value) || 0 }))} className="w-28" disabled={showSampleData} />
                            <span className="text-xs text-muted-foreground">words</span>
                          </div>
                        </div>

                        <Separator />

                        {/* Generate Button */}
                        <Button onClick={handleGenerateContent} disabled={isGeneratingContent} className="w-full h-11 font-semibold shadow-md shadow-primary/20">
                          {isGeneratingContent ? (
                            <span className="flex items-center gap-2">
                              <FiLoader className="w-4 h-4 animate-spin" />
                              Generating...
                            </span>
                          ) : (
                            <span className="flex items-center gap-2">
                              <FiZap className="w-4 h-4" />
                              Generate Content
                            </span>
                          )}
                        </Button>

                        {/* Loading Progress */}
                        {isGeneratingContent && (
                          <div className="space-y-2">
                            <Progress value={generationProgress} className="h-2" />
                            <p className="text-xs text-muted-foreground text-center">{generationStage}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Right: Tips & Recent (2 cols) */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Quick Tips */}
                    <Card className="shadow-md">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <FiTrendingUp className="w-4 h-4 text-primary" />
                          Quick Tips
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                          <p className="text-xs font-medium text-foreground mb-1">Be Specific with Keywords</p>
                          <p className="text-xs text-muted-foreground">Long-tail keywords (3-4 words) typically have higher conversion rates than broad terms.</p>
                        </div>
                        <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                          <p className="text-xs font-medium text-foreground mb-1">Define Your Voice</p>
                          <p className="text-xs text-muted-foreground">A clear brand voice description helps the AI maintain consistency across all content types.</p>
                        </div>
                        <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                          <p className="text-xs font-medium text-foreground mb-1">Optimal Word Count</p>
                          <p className="text-xs text-muted-foreground">Blog posts between 1,500-2,500 words tend to rank best for SEO.</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Recent Content */}
                    <Card className="shadow-md">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <FiArchive className="w-4 h-4 text-primary" />
                          Recent Content
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {contentLibrary.length === 0 && !showSampleData ? (
                          <div className="text-center py-6">
                            <FiFileText className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                            <p className="text-xs text-muted-foreground">No content generated yet.</p>
                            <p className="text-xs text-muted-foreground">Create your first content brief above.</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {(showSampleData ? [{ id: 'sample', content: SAMPLE_CONTENT, brief: { contentType: 'blog' }, createdAt: new Date().toISOString() } as LibraryItem] : contentLibrary.slice(0, 3)).map(item => (
                              <button key={item.id} onClick={() => { setSelectedLibraryItem(item); setActiveScreen('library') }} className="w-full text-left p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-secondary/50 transition-all">
                                <p className="text-xs font-medium truncate">{item?.content?.title || 'Untitled'}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{item?.brief?.contentType || 'blog'}</Badge>
                                  {(item?.content?.seo_score ?? 0) > 0 && (
                                    <span className={`text-[10px] font-medium ${getScoreColor(item?.content?.seo_score ?? 0)}`}>SEO: {item?.content?.seo_score}</span>
                                  )}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {/* ===== CONTENT REVIEW & GRAPHICS ===== */}
              {activeScreen === 'review' && (
                <>
                  {!displayContent ? (
                    <div className="flex flex-col items-center justify-center py-20">
                      <FiFileText className="w-12 h-12 text-muted-foreground/30 mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Content Generated Yet</h3>
                      <p className="text-sm text-muted-foreground mb-4">Head to the Content Studio to create your first piece of content.</p>
                      <Button variant="outline" onClick={() => setActiveScreen('studio')}>
                        <FiEdit3 className="w-4 h-4 mr-2" />
                        Go to Studio
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                      {/* SEO Sidebar */}
                      <div className="xl:col-span-2 space-y-4">
                        <Card className="shadow-md">
                          <CardHeader className="pb-2 px-4 pt-4">
                            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">SEO Metrics</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4 px-4 pb-4">
                            <ScoreCircle score={displayContent?.seo_score ?? 0} label="SEO Score" />
                            <Separator />
                            <ScoreCircle score={displayContent?.readability_score ?? 0} label="Readability" size="sm" />
                            <Separator />
                            <div>
                              <p className="text-xs font-medium mb-1">Word Count</p>
                              <Badge variant="secondary">{displayContent?.word_count ?? 0}</Badge>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Keyword Density */}
                        <Card className="shadow-md">
                          <CardHeader className="pb-2 px-4 pt-4">
                            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Keyword Density</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-2 px-4 pb-4">
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">Primary</span>
                              <span className="font-medium">{displayContent?.keyword_analysis?.keyword_density?.primary_density ?? 'N/A'}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">Secondary</span>
                              <span className="font-medium">{displayContent?.keyword_analysis?.keyword_density?.secondary_density ?? 'N/A'}</span>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Keywords */}
                        <Card className="shadow-md">
                          <CardHeader className="pb-2 px-4 pt-4">
                            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Keywords</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3 px-4 pb-4">
                            <div>
                              <p className="text-[10px] font-medium text-primary mb-1.5 uppercase">Primary</p>
                              <div className="space-y-1">
                                {Array.isArray(displayContent?.keyword_analysis?.primary_keywords) && displayContent.keyword_analysis.primary_keywords.map((kw, i) => (
                                  <div key={i} className="flex justify-between items-center text-xs">
                                    <span className="truncate mr-1">{kw?.keyword ?? ''}</span>
                                    <Badge variant="outline" className="text-[10px] px-1 py-0 flex-shrink-0">{kw?.volume ?? 0}</Badge>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-[10px] font-medium text-accent-foreground mb-1.5 uppercase">Secondary</p>
                              <div className="space-y-1">
                                {Array.isArray(displayContent?.keyword_analysis?.secondary_keywords) && displayContent.keyword_analysis.secondary_keywords.map((kw, i) => (
                                  <div key={i} className="flex justify-between items-center text-xs">
                                    <span className="truncate mr-1">{kw?.keyword ?? ''}</span>
                                    <Badge variant="outline" className="text-[10px] px-1 py-0 flex-shrink-0">{kw?.volume ?? 0}</Badge>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Center: Content */}
                      <div className="xl:col-span-6 space-y-4">
                        {/* Meta Description */}
                        <Card className="shadow-md border-primary/20">
                          <CardContent className="p-4">
                            <p className="text-xs font-medium text-muted-foreground mb-1 uppercase">Meta Description</p>
                            <p className="text-sm">{displayContent?.meta_description ?? 'No meta description available'}</p>
                          </CardContent>
                        </Card>

                        {/* Main Content */}
                        <Card className="shadow-md">
                          <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge>{displayContent?.content_type ?? 'Content'}</Badge>
                              {(displayContent?.seo_score ?? 0) > 0 && (
                                <Badge variant="outline" className={`${getScoreBg(displayContent?.seo_score ?? 0)}`}>SEO: {displayContent?.seo_score}</Badge>
                              )}
                            </div>
                            <CardTitle className="text-xl font-bold tracking-tight">{displayContent?.title ?? 'Untitled Content'}</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            {/* Render content */}
                            {displayContent?.content ? renderMarkdown(displayContent.content) : (
                              <p className="text-sm text-muted-foreground">No content body available.</p>
                            )}

                            {/* Heading Structure */}
                            {displayContent?.heading_structure && (
                              <>
                                <Separator className="my-4" />
                                <div>
                                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Heading Structure</p>
                                  <div className="p-3 rounded-lg bg-secondary/50 space-y-1">
                                    <p className="text-sm font-semibold">H1: {displayContent.heading_structure?.h1 ?? ''}</p>
                                    {Array.isArray(displayContent.heading_structure?.sections) && displayContent.heading_structure.sections.map((sec, i) => (
                                      <div key={i} className="flex items-start gap-2 text-xs ml-4">
                                        <span className="text-primary font-mono text-[10px] mt-0.5">H2</span>
                                        <span>{sec?.heading ?? ''}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </>
                            )}

                            {/* CTA */}
                            {displayContent?.cta && (
                              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                                <p className="text-xs font-medium text-primary mb-1 uppercase">Call to Action</p>
                                <p className="text-sm font-medium">{displayContent.cta}</p>
                              </div>
                            )}

                            {/* Hashtags */}
                            {Array.isArray(displayContent?.hashtags) && displayContent.hashtags.length > 0 && (
                              <div>
                                <p className="text-xs font-medium text-muted-foreground mb-2 uppercase">Hashtags</p>
                                <div className="flex flex-wrap gap-1.5">
                                  {displayContent.hashtags.map((tag, i) => (
                                    <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Brand Voice & Quality */}
                            <Separator className="my-4" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {displayContent?.brand_voice_check && (
                                <div className="p-3 rounded-lg bg-secondary/50">
                                  <p className="text-xs font-medium text-muted-foreground mb-1 uppercase">Brand Voice Check</p>
                                  <p className="text-xs">{displayContent.brand_voice_check}</p>
                                </div>
                              )}
                              {displayContent?.quality_assessment && (
                                <div className="p-3 rounded-lg bg-secondary/50">
                                  <p className="text-xs font-medium text-muted-foreground mb-1 uppercase">Quality Assessment</p>
                                  <p className="text-xs">{displayContent.quality_assessment}</p>
                                </div>
                              )}
                            </div>

                            {/* Recommendations */}
                            {Array.isArray(displayContent?.recommendations) && displayContent.recommendations.length > 0 && (
                              <div>
                                <p className="text-xs font-medium text-muted-foreground mb-2 uppercase">Recommendations</p>
                                <div className="space-y-1.5">
                                  {displayContent.recommendations.map((rec, i) => (
                                    <div key={i} className="flex items-start gap-2 text-xs">
                                      <FiCheck className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                                      <span>{rec}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </div>

                      {/* Right: Graphics Panel */}
                      <div className="xl:col-span-4 space-y-4">
                        <Card className="shadow-md">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm flex items-center gap-2">
                              <FiImage className="w-4 h-4 text-primary" />
                              Graphics Generator
                            </CardTitle>
                            <CardDescription className="text-xs">Create on-brand visuals for your content.</CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            {/* Dimension Presets */}
                            <div className="space-y-2">
                              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Dimension Preset</Label>
                              <div className="grid grid-cols-2 gap-2">
                                <DimensionPreset label="Blog Hero" dims="1200x630" active={selectedDimension === 'blog-hero'} onClick={() => setSelectedDimension('blog-hero')} />
                                <DimensionPreset label="Social Post" dims="1080x1080" active={selectedDimension === 'social-post'} onClick={() => setSelectedDimension('social-post')} />
                                <DimensionPreset label="Email Banner" dims="600x200" active={selectedDimension === 'email-banner'} onClick={() => setSelectedDimension('email-banner')} />
                                <DimensionPreset label="Ad Creative" dims="1200x628" active={selectedDimension === 'ad-creative'} onClick={() => setSelectedDimension('ad-creative')} />
                              </div>
                            </div>

                            {/* Style Direction */}
                            <div className="space-y-2">
                              <Label htmlFor="style-dir" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Style Direction</Label>
                              <Input id="style-dir" placeholder="e.g., Modern minimalist, vibrant gradients" value={styleDirection} onChange={(e) => setStyleDirection(e.target.value)} />
                            </div>

                            {/* Generate Graphics Button */}
                            <Button onClick={handleGenerateGraphics} disabled={isGeneratingGraphics} className="w-full" variant="outline">
                              {isGeneratingGraphics ? (
                                <span className="flex items-center gap-2">
                                  <FiLoader className="w-4 h-4 animate-spin" />
                                  Generating...
                                </span>
                              ) : (
                                <span className="flex items-center gap-2">
                                  <FiImage className="w-4 h-4" />
                                  Generate Graphics
                                </span>
                              )}
                            </Button>

                            {isGeneratingGraphics && (
                              <div className="space-y-2">
                                <Skeleton className="w-full h-40 rounded-lg" />
                                <Skeleton className="w-3/4 h-4 rounded" />
                                <Skeleton className="w-1/2 h-4 rounded" />
                              </div>
                            )}
                          </CardContent>
                        </Card>

                        {/* Generated Graphics Display */}
                        {displayGraphics && (
                          <Card className="shadow-md">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-sm">Generated Visual</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                              {/* Image Preview */}
                              {displayImages.length > 0 && displayImages.map((url, idx) => (
                                <div key={idx} className="relative rounded-lg overflow-hidden border border-border">
                                  <img src={url} alt={`Generated visual ${idx + 1}`} className="w-full h-auto object-cover" />
                                  <a href={url} target="_blank" rel="noopener noreferrer" className="absolute top-2 right-2 p-1.5 rounded-md bg-background/80 backdrop-blur-sm border border-border hover:bg-background transition-colors">
                                    <FiExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                </div>
                              ))}

                              {/* Graphics Details */}
                              <div className="space-y-2">
                                {displayGraphics?.image_description && (
                                  <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Description</p>
                                    <p className="text-xs mt-0.5">{displayGraphics.image_description}</p>
                                  </div>
                                )}
                                {displayGraphics?.style_applied && (
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs text-muted-foreground">Style:</p>
                                    <Badge variant="secondary" className="text-xs">{displayGraphics.style_applied}</Badge>
                                  </div>
                                )}
                                {displayGraphics?.dimensions_target && (
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs text-muted-foreground">Dimensions:</p>
                                    <Badge variant="outline" className="text-xs">{displayGraphics.dimensions_target}</Badge>
                                  </div>
                                )}
                                {displayGraphics?.content_alignment && (
                                  <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Content Alignment</p>
                                    <p className="text-xs mt-0.5">{displayGraphics.content_alignment}</p>
                                  </div>
                                )}
                                {Array.isArray(displayGraphics?.visual_elements) && displayGraphics.visual_elements.length > 0 && (
                                  <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase mb-1">Visual Elements</p>
                                    <div className="flex flex-wrap gap-1">
                                      {displayGraphics.visual_elements.map((el, i) => (
                                        <Badge key={i} variant="secondary" className="text-[10px]">{el}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {Array.isArray(displayGraphics?.color_palette) && displayGraphics.color_palette.length > 0 && (
                                  <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase mb-1">Color Palette</p>
                                    <div className="flex gap-1.5">
                                      {displayGraphics.color_palette.map((color, i) => (
                                        <div key={i} className="flex items-center gap-1">
                                          <div className="w-4 h-4 rounded-full border border-border" style={{ backgroundColor: color.startsWith('#') ? color : undefined }} />
                                          <span className="text-[10px] text-muted-foreground">{color}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {displayGraphics?.usage_recommendations && (
                                  <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Usage</p>
                                    <p className="text-xs mt-0.5">{displayGraphics.usage_recommendations}</p>
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        {/* Export Bar */}
                        <Card className="shadow-md">
                          <CardContent className="p-4">
                            <div className="flex flex-col gap-2">
                              <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleCopyContent}>
                                {copyStatus ? <FiCheck className="w-4 h-4 mr-2 text-green-600" /> : <FiCopy className="w-4 h-4 mr-2" />}
                                {copyStatus ? 'Copied!' : 'Copy Content'}
                              </Button>
                              {displayImages.length > 0 && (
                                <a href={displayImages[0]} download target="_blank" rel="noopener noreferrer" className="w-full">
                                  <Button variant="outline" size="sm" className="w-full justify-start">
                                    <FiDownload className="w-4 h-4 mr-2" />
                                    Download Image
                                  </Button>
                                </a>
                              )}
                              <Button size="sm" className="w-full justify-start" onClick={handleSaveToLibrary}>
                                <FiSave className="w-4 h-4 mr-2" />
                                Save to Library
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ===== CONTENT LIBRARY ===== */}
              {activeScreen === 'library' && (
                <div className="space-y-6">
                  {/* Filter Bar */}
                  <Card className="shadow-md">
                    <CardContent className="p-4">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="relative flex-1 w-full">
                          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input placeholder="Search content..." value={librarySearch} onChange={(e) => setLibrarySearch(e.target.value)} className="pl-9" />
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex flex-wrap gap-1">
                            {['all', 'blog', 'social', 'email', 'ad'].map(type => (
                              <button key={type} onClick={() => setLibraryFilter(type)} className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${libraryFilter === type ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}>
                                {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
                              </button>
                            ))}
                          </div>
                          <Separator orientation="vertical" className="h-6" />
                          <div className="flex gap-1">
                            <button onClick={() => setLibraryView('grid')} className={`p-1.5 rounded ${libraryView === 'grid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'}`}>
                              <FiGrid className="w-4 h-4" />
                            </button>
                            <button onClick={() => setLibraryView('list')} className={`p-1.5 rounded ${libraryView === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'}`}>
                              <FiList className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Content Grid/List */}
                  {filteredLibrary.length === 0 ? (
                    <div className="text-center py-20">
                      <FiArchive className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Content Found</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {contentLibrary.length === 0 ? 'Generate and save your first piece of content to see it here.' : 'No content matches your current filters.'}
                      </p>
                      {contentLibrary.length === 0 && (
                        <Button variant="outline" onClick={() => setActiveScreen('studio')}>
                          <FiEdit3 className="w-4 h-4 mr-2" />
                          Create Content
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className={libraryView === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
                      {filteredLibrary.map(item => (
                        <Card key={item.id} className="shadow-md hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedLibraryItem(item)}>
                          <CardContent className={`p-4 ${libraryView === 'list' ? 'flex items-center gap-4' : ''}`}>
                            {libraryView === 'grid' ? (
                              <>
                                <div className="flex items-center justify-between mb-2">
                                  <Badge variant="secondary" className="text-xs">{item?.brief?.contentType || 'blog'}</Badge>
                                  {(item?.content?.seo_score ?? 0) > 0 && (
                                    <span className={`text-xs font-bold ${getScoreColor(item?.content?.seo_score ?? 0)}`}>{item?.content?.seo_score}</span>
                                  )}
                                </div>
                                <h4 className="text-sm font-semibold mb-1 line-clamp-2">{item?.content?.title || 'Untitled'}</h4>
                                <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{item?.content?.meta_description || ''}</p>
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] text-muted-foreground">{item?.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</span>
                                  {item?.graphicsImages?.length > 0 && (
                                    <FiImage className="w-3.5 h-3.5 text-muted-foreground" />
                                  )}
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Badge variant="secondary" className="text-[10px]">{item?.brief?.contentType || 'blog'}</Badge>
                                    <h4 className="text-sm font-semibold truncate">{item?.content?.title || 'Untitled'}</h4>
                                  </div>
                                  <p className="text-xs text-muted-foreground truncate">{item?.content?.meta_description || ''}</p>
                                </div>
                                <div className="flex items-center gap-3 flex-shrink-0">
                                  {(item?.content?.seo_score ?? 0) > 0 && (
                                    <span className={`text-xs font-bold ${getScoreColor(item?.content?.seo_score ?? 0)}`}>SEO: {item?.content?.seo_score}</span>
                                  )}
                                  <span className="text-[10px] text-muted-foreground">{item?.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</span>
                                </div>
                              </>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* Library Detail Dialog */}
                  <Dialog open={!!selectedLibraryItem} onOpenChange={(open) => { if (!open) setSelectedLibraryItem(null) }}>
                    <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>{selectedLibraryItem?.content?.title || 'Untitled'}</DialogTitle>
                        <DialogDescription className="flex items-center gap-2 pt-1">
                          <Badge>{selectedLibraryItem?.brief?.contentType || 'Content'}</Badge>
                          {(selectedLibraryItem?.content?.seo_score ?? 0) > 0 && (
                            <Badge variant="outline">SEO: {selectedLibraryItem?.content?.seo_score}</Badge>
                          )}
                          <span className="text-xs text-muted-foreground">{selectedLibraryItem?.createdAt ? new Date(selectedLibraryItem.createdAt).toLocaleDateString() : ''}</span>
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        {selectedLibraryItem?.content?.meta_description && (
                          <div className="p-3 rounded-lg bg-secondary/50">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Meta Description</p>
                            <p className="text-sm">{selectedLibraryItem.content.meta_description}</p>
                          </div>
                        )}

                        {selectedLibraryItem?.content?.content && renderMarkdown(selectedLibraryItem.content.content)}

                        {selectedLibraryItem?.content?.cta && (
                          <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                            <p className="text-xs font-medium text-primary mb-1">CTA</p>
                            <p className="text-sm">{selectedLibraryItem.content.cta}</p>
                          </div>
                        )}

                        {Array.isArray(selectedLibraryItem?.content?.hashtags) && selectedLibraryItem.content.hashtags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {selectedLibraryItem.content.hashtags.map((tag, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>
                            ))}
                          </div>
                        )}

                        {Array.isArray(selectedLibraryItem?.graphicsImages) && selectedLibraryItem.graphicsImages.length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-2 uppercase">Associated Graphics</p>
                            {selectedLibraryItem.graphicsImages.map((url, i) => (
                              <img key={i} src={url} alt={`Graphic ${i + 1}`} className="w-full rounded-lg border border-border" />
                            ))}
                          </div>
                        )}

                        <div className="flex gap-2 pt-2">
                          <Button variant="outline" size="sm" onClick={() => {
                            if (selectedLibraryItem?.content) {
                              setGeneratedContent(selectedLibraryItem.content)
                              if (selectedLibraryItem?.graphics) setGeneratedGraphics(selectedLibraryItem.graphics)
                              if (Array.isArray(selectedLibraryItem?.graphicsImages)) setGraphicsImages(selectedLibraryItem.graphicsImages)
                              if (selectedLibraryItem?.brief) setContentBrief(selectedLibraryItem.brief)
                              setSelectedLibraryItem(null)
                              setActiveScreen('review')
                            }
                          }}>
                            <FiEye className="w-4 h-4 mr-2" />
                            Open in Review
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => {
                            if (selectedLibraryItem?.brief) {
                              setContentBrief(selectedLibraryItem.brief)
                              setSelectedLibraryItem(null)
                              setActiveScreen('studio')
                            }
                          }}>
                            <FiRefreshCw className="w-4 h-4 mr-2" />
                            Re-generate
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDeleteLibraryItem(selectedLibraryItem?.id || '')}>
                            <FiTrash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              )}

              {/* ===== BRAND SETTINGS ===== */}
              {activeScreen === 'settings' && (
                <div className="max-w-2xl mx-auto space-y-6">
                  {/* Brand Voice */}
                  <Card className="shadow-md">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FiType className="w-5 h-5 text-primary" />
                        Brand Voice
                      </CardTitle>
                      <CardDescription>Define the voice and personality of your brand for consistent content.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="settings-voice" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Voice Description</Label>
                        <Textarea id="settings-voice" placeholder="e.g., Professional yet approachable. We use data to inform, but keep our language accessible. We empower our audience with actionable insights." value={brandSettings.brandVoice} onChange={(e) => setBrandSettings(prev => ({ ...prev, brandVoice: e.target.value }))} rows={4} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Tone Adjectives</Label>
                        <div className="flex gap-2">
                          <Input placeholder="e.g., Empowering, Insightful" value={toneAdjectiveInput} onChange={(e) => setToneAdjectiveInput(e.target.value)} onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              const trimmed = toneAdjectiveInput.trim()
                              if (trimmed && !brandSettings.toneAdjectives.includes(trimmed)) {
                                setBrandSettings(prev => ({ ...prev, toneAdjectives: [...prev.toneAdjectives, trimmed] }))
                                setToneAdjectiveInput('')
                              }
                            }
                          }} />
                          <Button variant="outline" size="sm" onClick={() => {
                            const trimmed = toneAdjectiveInput.trim()
                            if (trimmed && !brandSettings.toneAdjectives.includes(trimmed)) {
                              setBrandSettings(prev => ({ ...prev, toneAdjectives: [...prev.toneAdjectives, trimmed] }))
                              setToneAdjectiveInput('')
                            }
                          }}>
                            <FiPlus className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {Array.isArray(brandSettings?.toneAdjectives) && brandSettings.toneAdjectives.map(adj => (
                            <Badge key={adj} variant="secondary" className="text-xs gap-1">
                              {adj}
                              <button onClick={() => setBrandSettings(prev => ({ ...prev, toneAdjectives: prev.toneAdjectives.filter(a => a !== adj) }))} className="ml-0.5 hover:text-destructive">
                                <FiX className="w-3 h-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Default Preferences */}
                  <Card className="shadow-md">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <FiSettings className="w-5 h-5 text-primary" />
                        Default Preferences
                      </CardTitle>
                      <CardDescription>Set default values that will be pre-filled in your content briefs.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Default Content Type</Label>
                        <Select value={brandSettings.defaultContentType} onValueChange={(val) => setBrandSettings(prev => ({ ...prev, defaultContentType: val }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select content type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="blog">Blog Post</SelectItem>
                            <SelectItem value="social">Social Media</SelectItem>
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="ad">Ad Copy</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Preferred Keyword Count</Label>
                        <Input type="number" value={brandSettings.preferredKeywordCount} onChange={(e) => setBrandSettings(prev => ({ ...prev, preferredKeywordCount: parseInt(e.target.value) || 3 }))} min={1} max={10} className="w-32" />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Target Word Count Range</Label>
                        <div className="flex items-center gap-3">
                          <Input type="number" value={brandSettings.targetWordMin} onChange={(e) => setBrandSettings(prev => ({ ...prev, targetWordMin: parseInt(e.target.value) || 0 }))} className="w-28" />
                          <span className="text-sm text-muted-foreground">to</span>
                          <Input type="number" value={brandSettings.targetWordMax} onChange={(e) => setBrandSettings(prev => ({ ...prev, targetWordMax: parseInt(e.target.value) || 0 }))} className="w-28" />
                          <span className="text-xs text-muted-foreground">words</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Save Button */}
                  <div className="flex items-center gap-3">
                    <Button onClick={handleSaveSettings} className="shadow-md shadow-primary/20">
                      <FiSave className="w-4 h-4 mr-2" />
                      Save Settings
                    </Button>
                    {settingsSaved && (
                      <span className="text-sm text-green-600 font-medium flex items-center gap-1">
                        <FiCheck className="w-4 h-4" />
                        Settings saved successfully
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </main>
      </div>
    </ErrorBoundary>
  )
}
