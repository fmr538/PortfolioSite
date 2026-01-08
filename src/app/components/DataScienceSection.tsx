import { DataVisualization } from './DataVisualization';
import { Brain, BarChart3, Database, TrendingUp } from 'lucide-react';

export function DataScienceSection() {
  const skills = [
    {
      icon: <Brain size={32} />,
      title: 'Machine Learning',
      description: 'Building predictive models and neural networks',
    },
    {
      icon: <BarChart3 size={32} />,
      title: 'Data Analysis',
      description: 'Extracting insights from complex datasets',
    },
    {
      icon: <Database size={32} />,
      title: 'Big Data',
      description: 'Working with large-scale data processing',
    },
    {
      icon: <TrendingUp size={32} />,
      title: 'Visualization',
      description: 'Creating compelling data stories',
    },
  ];

  return (
    <section id="data-science" className="min-h-screen bg-slate-900 text-white">
      <div className="container mx-auto px-6 py-20">
        <h2 className="text-4xl md:text-5xl text-center mb-4">
          Data Science & Analytics
        </h2>
        <p className="text-center text-gray-400 mb-16 max-w-2xl mx-auto">
          Transforming data into actionable insights through advanced analytics
          and machine learning
        </p>

        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          {/* 3D Visualization */}
          <div className="h-96 md:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
            <DataVisualization />
          </div>

          {/* Skills Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {skills.map((skill, index) => (
              <div
                key={index}
                className="p-6 bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 hover:border-blue-500 transition-all hover:transform hover:scale-105"
              >
                <div className="text-blue-400 mb-4">{skill.icon}</div>
                <h3 className="text-xl mb-2">{skill.title}</h3>
                <p className="text-gray-400 text-sm">{skill.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Technologies */}
        <div className="text-center">
          <h3 className="text-2xl mb-8">Technologies & Tools</h3>
          <div className="flex flex-wrap gap-4 justify-center">
            {['Python', 'R', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Scikit-learn', 'SQL', 'Tableau', 'Power BI'].map(
              (tech) => (
                <span
                  key={tech}
                  className="px-4 py-2 bg-blue-500/10 border border-blue-500/30 rounded-full text-blue-300"
                >
                  {tech}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
