import axios from 'axios';
import type { 
  ApiResponse, 
  Message, 
  SendMessageRequest, 
  SendMessageResponse,
  OrganizationInfo,
  ModerationResult,
  MessageLog,
  ArchiveEntry,
  BlogArticle,
  TeamMember
} from '@/types';
import { badWordPatterns } from './badWordPatterns';

// Simulated delay for realistic API behavior
const simulateDelay = (ms: number = 500) => 
  new Promise(resolve => setTimeout(resolve, ms));

// Generate unique ID
const generateId = () => `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Mock message storage (in-memory)
let messageStore: Message[] = [];
const messageLogStore: MessageLog[] = [];
const archiveStore: ArchiveEntry[] = [];

// Mock API base
const MOCK_API_BASE = 'https://jsonplaceholder.typicode.com';

// Moderation simulation
const moderateContent = (content: string): ModerationResult => {
  const lowerContent = content.toLowerCase();
  const flagged: string[] = [];
  let maxSeverity: ModerationResult['severity'] = 'low';
  
  const severityOrder = { low: 0, medium: 1, high: 2, critical: 3 };

  for (const pattern of badWordPatterns) {
    if (lowerContent.includes(pattern.word)) {
      flagged.push(pattern.word);
      if (severityOrder[pattern.severity] > severityOrder[maxSeverity]) {
        maxSeverity = pattern.severity;
      }
    }
  }

  if (flagged.length === 0) {
    return { isApproved: true, severity: 'low' };
  }

  return {
    isApproved: false,
    flaggedContent: flagged,
    severity: maxSeverity,
    explanation: `Le contenu contient des termes inappropriés : ${flagged.join(', ')}`,
    legalWarning: maxSeverity === 'critical' 
      ? "Ce type de message peut être qualifié de harcèlement selon l'article 222-33-2-2 du Code pénal, passible de 2 ans d'emprisonnement et 30 000€ d'amende."
      : maxSeverity === 'high'
      ? "Ce langage peut être considéré comme une injure publique selon la loi du 29 juillet 1881."
      : "Ce type de langage est inapproprié et peut constituer une violation des conditions d'utilisation.",
    sanctions: [
      maxSeverity === 'critical' ? 'Suspension immédiate du compte' : 'Avertissement officiel',
      maxSeverity === 'high' || maxSeverity === 'critical' ? 'Signalement aux autorités compétentes' : 'Rappel des règles de conduite',
      'Notification au tuteur légal',
    ],
    therapyAdviceVictim: "Si votre enfant a reçu ce message, restez calme et rassurez-le. Expliquez-lui que ce comportement n'est pas acceptable et qu'il a bien fait de vous en parler. Encouragez l'expression de ses émotions et envisagez une consultation avec un psychologue si nécessaire.",
    therapyAdviceHarasser: "Si votre enfant a envoyé ce message, il est important d'avoir une conversation calme mais ferme sur les conséquences de ses actes. Expliquez-lui l'impact de ses mots sur les autres et envisagez un accompagnement éducatif pour développer son empathie.",
  };
};

// Censor content
const censorContent = (content: string, flaggedWords: string[]): string => {
  let censored = content;
  for (const word of flaggedWords) {
    const regex = new RegExp(word, 'gi');
    censored = censored.replace(regex, 'X'.repeat(word.length));
  }
  return censored;
};

export const mockApi = {
  // Validate user exists
  async validateUser(userId: string): Promise<ApiResponse<boolean>> {
    await simulateDelay(300);
    try {
      await axios.get(`${MOCK_API_BASE}/users/1`);
      return {
        success: true,
        data: true,
        timestamp: new Date(),
      };
    } catch {
      return {
        success: false,
        error: 'User validation failed',
        timestamp: new Date(),
      };
    }
  },

  // Send message with moderation
  async sendMessage(request: SendMessageRequest, senderName: string, receiverName: string): Promise<ApiResponse<SendMessageResponse>> {
    await simulateDelay(Math.random() * 500 + 200);
    
    // Simulate occasional failures (5% chance)
    if (Math.random() < 0.05) {
      return {
        success: false,
        error: 'Network timeout - message delivery failed',
        timestamp: new Date(),
      };
    }

    const moderationResult = moderateContent(request.content);
    const messageId = generateId();
    
    let displayContent = request.content;
    let isBlurred = false;

    if (!moderationResult.isApproved && moderationResult.flaggedContent) {
      displayContent = censorContent(request.content, moderationResult.flaggedContent);
      isBlurred = true;

      // Create archive entry for flagged content
      const logEntry: MessageLog = {
        id: generateId(),
        messageId,
        senderId: request.senderId,
        senderName,
        receiverId: request.receiverId,
        receiverName,
        content: request.content,
        timestamp: new Date(),
        status: 'flagged',
        moderationResult,
        mediaType: request.media?.type,
      };
      messageLogStore.push(logEntry);

      const archiveEntry: ArchiveEntry = {
        id: generateId(),
        messageLog: logEntry,
        flaggedWords: moderationResult.flaggedContent,
        explanation: moderationResult.explanation || '',
        sanctions: moderationResult.sanctions || [],
        therapyAdviceVictim: moderationResult.therapyAdviceVictim || '',
        therapyAdviceHarasser: moderationResult.therapyAdviceHarasser || '',
        legalWarning: moderationResult.legalWarning || '',
        createdAt: new Date(),
      };
      archiveStore.push(archiveEntry);
    } else {
      // Log approved message
      messageLogStore.push({
        id: generateId(),
        messageId,
        senderId: request.senderId,
        senderName,
        receiverId: request.receiverId,
        receiverName,
        content: request.content,
        timestamp: new Date(),
        status: 'approved',
        mediaType: request.media?.type,
      });
    }

    const newMessage: Message = {
      id: messageId,
      senderId: request.senderId,
      receiverId: request.receiverId,
      content: displayContent,
      timestamp: new Date(),
      status: 'sent',
      media: request.media,
      isBlurred,
      moderationResult: !moderationResult.isApproved ? moderationResult : undefined,
    };

    messageStore.push(newMessage);

    // Simulate message becoming delivered after a delay
    setTimeout(() => {
      const msg = messageStore.find(m => m.id === messageId);
      if (msg) msg.status = 'delivered';
    }, 1000);

    return {
      success: true,
      data: {
        messageId,
        status: 'sent',
        moderationResult: !moderationResult.isApproved ? moderationResult : undefined,
      },
      timestamp: new Date(),
    };
  },

  // Get messages for a user
  async getMessages(userId: string): Promise<ApiResponse<Message[]>> {
    await simulateDelay(200);
    
    const userMessages = messageStore.filter(
      m => m.senderId === userId || m.receiverId === userId
    );

    return {
      success: true,
      data: userMessages,
      timestamp: new Date(),
    };
  },

  // Get all messages between two users
  async getConversation(user1Id: string, user2Id: string): Promise<ApiResponse<Message[]>> {
    await simulateDelay(200);

    const conversation = messageStore.filter(
      m => (m.senderId === user1Id && m.receiverId === user2Id) ||
           (m.senderId === user2Id && m.receiverId === user1Id)
    ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    return {
      success: true,
      data: conversation,
      timestamp: new Date(),
    };
  },

  // Get message logs
  async getMessageLogs(): Promise<ApiResponse<MessageLog[]>> {
    await simulateDelay(200);
    return {
      success: true,
      data: [...messageLogStore].sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
      timestamp: new Date(),
    };
  },

  // Get archives
  async getArchives(): Promise<ApiResponse<ArchiveEntry[]>> {
    await simulateDelay(200);
    return {
      success: true,
      data: [...archiveStore].sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
      timestamp: new Date(),
    };
  },

  // Clear all messages
  async clearMessages(): Promise<ApiResponse<void>> {
    await simulateDelay(100);
    messageStore = [];
    return {
      success: true,
      timestamp: new Date(),
    };
  },

  // Validate organization
  async validateOrganization(org: OrganizationInfo): Promise<ApiResponse<boolean>> {
    await simulateDelay(400);
    
    const isValid = org.name.length >= 2 && 
                    org.email.includes('@') && 
                    org.phone.length >= 8;

    return {
      success: isValid,
      data: isValid,
      error: isValid ? undefined : 'Invalid organization details',
      timestamp: new Date(),
    };
  },

  // Get blog articles
  async getBlogArticles(): Promise<ApiResponse<BlogArticle[]>> {
    await simulateDelay(300);
    
    const articles: BlogArticle[] = [
      {
        id: '1',
        title: 'Comment notre API protège vos enfants en ligne',
        slug: 'protection-enfants-en-ligne',
        excerpt: 'Découvrez comment notre technologie d\'IA analyse et filtre les messages en temps réel pour créer un environnement numérique sûr.',
        content: `Notre API utilise des algorithmes avancés de traitement du langage naturel pour détecter les contenus inappropriés...`,
        category: 'guide',
        author: 'Équipe SafeChat',
        publishedAt: new Date('2024-01-15'),
        readTime: 8,
        coverImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
        tags: ['sécurité', 'IA', 'protection'],
      },
      {
        id: '2',
        title: 'Intégration avec WhatsApp : Guide complet',
        slug: 'integration-whatsapp',
        excerpt: 'Apprenez à intégrer notre solution de modération avec WhatsApp Business API en quelques étapes simples.',
        content: `L'intégration avec WhatsApp se fait via notre webhook sécurisé...`,
        category: 'integration',
        author: 'Équipe Technique',
        publishedAt: new Date('2024-02-01'),
        readTime: 12,
        coverImage: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800',
        tags: ['whatsapp', 'intégration', 'API'],
      },
      {
        id: '3',
        title: 'Comprendre le harcèlement en ligne',
        slug: 'comprendre-harcelement-ligne',
        excerpt: 'Les différentes formes de harcèlement numérique et comment les identifier.',
        content: `Le cyberharcèlement peut prendre de nombreuses formes...`,
        category: 'security',
        author: 'Dr. Marie Laurent',
        publishedAt: new Date('2024-02-15'),
        readTime: 10,
        coverImage: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800',
        tags: ['harcèlement', 'éducation', 'prévention'],
      },
      {
        id: '4',
        title: 'API Reference : Documentation technique',
        slug: 'api-reference',
        excerpt: 'Documentation complète de notre API REST pour les développeurs.',
        content: `Endpoints disponibles, authentification, et exemples de code...`,
        category: 'api',
        author: 'Équipe Dev',
        publishedAt: new Date('2024-03-01'),
        readTime: 15,
        coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
        tags: ['API', 'documentation', 'développement'],
      },
      {
        id: '5',
        title: 'Intégration Messenger et Instagram',
        slug: 'integration-messenger-instagram',
        excerpt: 'Comment protéger les conversations de vos enfants sur Meta.',
        content: `Guide d'intégration avec les API Meta Business...`,
        category: 'integration',
        author: 'Équipe Partenariats',
        publishedAt: new Date('2024-03-10'),
        readTime: 11,
        coverImage: 'https://images.unsplash.com/photo-1611262588024-d12430b98920?w=800',
        tags: ['messenger', 'instagram', 'meta'],
      },
      {
        id: '6',
        title: 'FAQ : Vos questions fréquentes',
        slug: 'faq',
        excerpt: 'Réponses aux questions les plus courantes sur notre solution.',
        content: `Q: Comment fonctionne la modération ? A: Notre IA analyse chaque message...`,
        category: 'faq',
        author: 'Support Client',
        publishedAt: new Date('2024-03-20'),
        readTime: 6,
        coverImage: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=800',
        tags: ['FAQ', 'support', 'aide'],
      },
    ];

    return {
      success: true,
      data: articles,
      timestamp: new Date(),
    };
  },

  // Get single article
  async getBlogArticle(slug: string): Promise<ApiResponse<BlogArticle | null>> {
    await simulateDelay(200);
    const response = await this.getBlogArticles();
    const article = response.data?.find(a => a.slug === slug) || null;
    return {
      success: !!article,
      data: article,
      timestamp: new Date(),
    };
  },

  // Get team members
  async getTeamMembers(): Promise<ApiResponse<TeamMember[]>> {
    await simulateDelay(300);
    
    const team: TeamMember[] = [
      {
        id: '1',
        name: 'Barthez Kenwou',
        role: 'CEO & Co-fondateur',
        email: 'kenwoubarthez@gmail.com',
        phone: '+237 655 646 688',
        linkedIn: 'https://linkedin.com/in/barthez-kenwou',
        avatar: 'data:image/jpeg;base64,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',
        bio: 'Ingénieur DevOps et Expert en génie logiciel, avec plus de 5 ans d\'expérience en conception et déploiement d\'infrastructure tobuste et scalable.',
      },
      {
        id: '2',
        name: 'Herman Moukam',
        role: 'CTO & Co-fondateur',
        email: 'herman-moukam@gmail.com',
        phone: '+237 6 79 45 67 89',
        linkedIn: 'https://linkedin.com/in/herman-moukam',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
        bio: 'Ingénieure en IA spécialisée dans le traitement du langage naturel.',
      },
      {
        id: '3',
        name: 'Ateba Ghislain',
        role: 'Lead Developer',
        email: 'ateba@gmail.com',
        phone: '+237 6 87 65 43 21',
        linkedIn: 'https://linkedin.com/in/ghislain-ateba',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        bio: 'Développeur full-stack passionné par la création de solutions sécurisées.',
      },
      {
        id: '4',
        name: 'Melvis Najelas',
        role: 'Developpeur Frontend & Deisigner',
        email: 'melvis-najelas@gmail.com',
        phone: '+237 6 98 76 54 32',
        linkedIn: 'https://linkedin.com/in/melvis-najelas',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
        bio: 'Développeur frontend et designer UX/UI avec un œil pour les détails et la convivialité.',
      },
    ];

    return {
      success: true,
      data: team,
      timestamp: new Date(),
    };
  },

  // Submit contact form
  async submitContactForm(form: { name: string; email: string; subject: string; message: string }): Promise<ApiResponse<void>> {
    await simulateDelay(500);
    
    // Simulate validation
    if (!form.email.includes('@')) {
      return {
        success: false,
        error: 'Email invalide',
        timestamp: new Date(),
      };
    }

    return {
      success: true,
      timestamp: new Date(),
    };
  },

  // Health check
  async healthCheck(): Promise<ApiResponse<{ status: string }>> {
    try {
      await axios.get(`${MOCK_API_BASE}/posts/1`);
      return {
        success: true,
        data: { status: 'healthy' },
        timestamp: new Date(),
      };
    } catch {
      return {
        success: false,
        error: 'API is unreachable',
        timestamp: new Date(),
      };
    }
  },
};

export default mockApi;