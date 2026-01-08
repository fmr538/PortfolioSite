import { ExternalLink, Github } from 'lucide-react';

export function ProjectsSection() {
  const projects = [
    {
      title: 'E-Commerce Platform',
      description:
        'Full-stack web application with React, Node.js, and MongoDB. Features include user authentication, shopping cart, and payment integration.',
      tags: ['React', 'Node.js', 'MongoDB', 'Stripe'],
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      title: 'AI Image Classifier',
      description:
        'Deep learning model using TensorFlow to classify images with 95% accuracy. Deployed as a REST API for real-time predictions.',
      tags: ['Python', 'TensorFlow', 'Flask', 'Docker'],
      gradient: 'from-purple-500 to-pink-500',
    },
    {
      title: 'Real-time Chat App',
      description:
        'WebSocket-based chat application with React and Socket.io. Supports group chats, file sharing, and message encryption.',
      tags: ['React', 'Socket.io', 'Express', 'PostgreSQL'],
      gradient: 'from-green-500 to-teal-500',
    },
    {
      title: 'Data Dashboard',
      description:
        'Interactive analytics dashboard with real-time data visualization. Built with React, D3.js, and powered by a Python backend.',
      tags: ['React', 'D3.js', 'Python', 'FastAPI'],
      gradient: 'from-orange-500 to-red-500',
    },
  ];

  return (
    <section id="projects" className="min-h-screen bg-white">
      <div className="container mx-auto px-6 py-20">
        <h2 className="text-4xl md:text-5xl text-center mb-4 text-gray-900">
          Featured Projects
        </h2>
        <p className="text-center text-gray-600 mb-16 max-w-2xl mx-auto">
          A selection of projects that showcase my skills in web development,
          data science, and software engineering
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {projects.map((project, index) => (
            <div
              key={index}
              className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-200"
            >
              {/* Gradient Header */}
              <div
                className={`h-48 bg-gradient-to-br ${project.gradient} relative`}
              >
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-2xl mb-3 text-gray-900">
                  {project.title}
                </h3>
                <p className="text-gray-600 mb-4">{project.description}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Links */}
                <div className="flex gap-4">
                  <a
                    href="#"
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    <Github size={18} />
                    <span>Code</span>
                  </a>
                  <a
                    href="#"
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    <ExternalLink size={18} />
                    <span>Live Demo</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
