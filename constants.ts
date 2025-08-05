
import type { UserRole } from './types';

export const USER_ROLES: UserRole[] = [
    {
        id: 'designer',
        name: 'Circuit Designer',
        description: 'Design, simulate, and refine circuit schematics.',
    },
    {
        id: 'engineer',
        name: 'Quality Engineer',
        description: 'Run comprehensive tests to ensure circuit reliability and quality.',
    },
    {
        id: 'technician',
        name: 'Production Technician',
        description: 'Verify circuit integrity and functionality during production.',
    }
];

export const GEMINI_MODEL = 'gemini-2.5-flash';

export const BRANDING = {
  "brand": {
    "organizationShortName": "HERE AND NOW AI",
    "organizationLongName": "HERE AND NOW AI - Artificial Intelligence Research Institute",
    "website": "https://hereandnowai.com",
    "email": "info@hereandnowai.com",
    "mobile": "+91 996 296 1000",
    "slogan": "designed with passion for innovation",
    "colors": {
      "primary": "#FFDF00",
      "secondary": "#004040"
    },
    "logo": {
      "title": "https://raw.githubusercontent.com/hereandnowai/images/refs/heads/main/logos/HNAI%20Title%20-Teal%20%26%20Golden%20Logo%20-%20DESIGN%203%20-%20Raj-07.png",
      "favicon": "https://raw.githubusercontent.com/hereandnowai/images/refs/heads/main/logos/favicon-logo-with-name.png"
    },
    "chatbot": {
      "avatar": "https://raw.githubusercontent.com/hereandnowai/images/refs/heads/main/logos/caramel.jpeg",
      "face": "https://raw.githubusercontent.com/hereandnowai/images/refs/heads/main/logos/caramel-face.jpeg"
    },
    "socialMedia": {
      "blog": "https://hereandnowai.com/blog",
      "linkedin": "https://www.linkedin.com/company/hereandnowai/",
      "instagram": "https://instagram.com/hereandnow_ai",
      "github": "https://github.com/hereandnowai",
      "x": "https://x.com/hereandnow_ai",
      "youtube": "https://youtube.com/@hereandnow_ai"
    }
  }
};