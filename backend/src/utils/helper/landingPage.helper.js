export function buildDefaultLandingPageConfig(event) {
  return {
    template: 'modern',
    theme: {
      primaryColor: '#4F46E5',
      backgroundColor: '#FFFFFF',
      textColor: '#111827',
      fontFamily: 'Inter',
    },
    hero: {
      heading: event.title,
      subheading: `${event.category} • ${event.mode === 'online' ? 'Online Event' : event.venue}`,
      bannerUrl: event.banner_url || '',
      highlights: [],
    },
    sections: [
      {
        id: 'sec-about',
        type: 'about',
        title: 'About the Event',
        enabled: true,
        data: {
          content: event.description || '',
        },
      },
      {
        id: 'sec-schedule',
        type: 'schedule',
        title: 'Event Schedule',
        enabled: true,
        data: {
          items: [],
        },
      },
      {
        id: 'sec-speakers',
        type: 'speakers',
        title: 'Speakers & Guests',
        enabled: true,
        data: {
          items: [],
        },
      },
      {
        id: 'sec-sponsors',
        type: 'sponsors',
        title: 'Sponsors',
        enabled: false,
        data: {
          items: [],
        },
      },
      {
        id: 'sec-venue',
        type: 'venue',
        title: 'Venue Details',
        enabled: true,
        data: {
          mode: event.mode,
          venue: event.venue,
          instructions: '',
        },
      },
      {
        id: 'sec-faqs',
        type: 'faqs',
        title: 'FAQs',
        enabled: true,
        data: {
          items: [],
        },
      },
      {
        id: 'sec-contact',
        type: 'contact',
        title: 'Contact Information',
        enabled: true,
        data: {
          contactInfo: event.contact_info || '',
          organizerDetails: event.organizer_details || '',
        },
      },
    ],
  };
}
