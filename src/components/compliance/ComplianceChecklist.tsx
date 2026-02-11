import { useState } from 'react';
import { CheckSquare, Square, ChevronDown, ChevronRight, TrendingUp } from 'lucide-react';

interface ChecklistItem {
  id: string;
  task: string;
  checked: boolean;
  critical: boolean;
}

interface ChecklistSection {
  id: string;
  title: string;
  frequency: string;
  items: ChecklistItem[];
  expanded: boolean;
}

const initialChecklist: ChecklistSection[] = [
  {
    id: 'daily',
    title: 'Daily Operations',
    frequency: 'Complete every day before opening',
    expanded: true,
    items: [
      { id: 'd1', task: 'Fire extinguisher accessible and charged', checked: false, critical: true },
      { id: 'd2', task: 'First aid kit stocked', checked: false, critical: false },
      { id: 'd3', task: 'Food held at proper temperatures (Hot >135°F, Cold <41°F)', checked: false, critical: true },
      { id: 'd4', task: 'Handwashing station operational with soap and paper towels', checked: false, critical: true },
      { id: 'd5', task: 'All food properly covered/protected', checked: false, critical: true },
      { id: 'd6', task: 'Gray water tank not full (must be <80% capacity)', checked: false, critical: true },
      { id: 'd7', task: 'Propane connections secure with no leaks', checked: false, critical: true },
      { id: 'd8', task: 'All permits displayed in visible location', checked: false, critical: false },
      { id: 'd9', task: 'Truck exterior clean and presentable', checked: false, critical: false },
      { id: 'd10', task: 'Menu board updated with current prices', checked: false, critical: false },
    ],
  },
  {
    id: 'weekly',
    title: 'Weekly Tasks',
    frequency: 'Complete once per week',
    expanded: false,
    items: [
      { id: 'w1', task: 'Deep clean all cooking equipment', checked: false, critical: false },
      { id: 'w2', task: 'Sanitize all food contact surfaces', checked: false, critical: true },
      { id: 'w3', task: 'Check fire suppression system', checked: false, critical: true },
      { id: 'w4', task: 'Inventory management (log all food items)', checked: false, critical: false },
      { id: 'w5', task: 'Review temperature logs', checked: false, critical: false },
      { id: 'w6', task: 'Check refrigerator/freezer temperatures', checked: false, critical: true },
      { id: 'w7', task: 'Inspect electrical cords and connections', checked: false, critical: false },
      { id: 'w8', task: 'Clean exhaust hood and filters', checked: false, critical: false },
    ],
  },
  {
    id: 'monthly',
    title: 'Monthly Tasks',
    frequency: 'Complete once per month',
    expanded: false,
    items: [
      { id: 'm1', task: 'Equipment maintenance check', checked: false, critical: false },
      { id: 'm2', task: 'Pest control inspection', checked: false, critical: true },
      { id: 'm3', task: 'Review all permit expiration dates', checked: false, critical: true },
      { id: 'm4', task: 'Update menu board photos for AI analysis', checked: false, critical: false },
      { id: 'm5', task: 'Review insurance coverage', checked: false, critical: false },
      { id: 'm6', task: 'Vehicle maintenance (oil change, tire pressure)', checked: false, critical: false },
      { id: 'm7', task: 'Calibrate thermometers', checked: false, critical: true },
      { id: 'm8', task: 'Review employee food handler cards', checked: false, critical: true },
    ],
  },
];

export default function ComplianceChecklist() {
  const [checklist, setChecklist] = useState<ChecklistSection[]>(initialChecklist);

  const toggleSection = (sectionId: string) => {
    setChecklist(
      checklist.map((section) =>
        section.id === sectionId ? { ...section, expanded: !section.expanded } : section
      )
    );
  };

  const toggleItem = (sectionId: string, itemId: string) => {
    setChecklist(
      checklist.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              items: section.items.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
              ),
            }
          : section
      )
    );
  };

  const getTotalItems = () => {
    return checklist.reduce((sum, section) => sum + section.items.length, 0);
  };

  const getCompletedItems = () => {
    return checklist.reduce(
      (sum, section) => sum + section.items.filter((item) => item.checked).length,
      0
    );
  };

  const completionPercentage = Math.round((getCompletedItems() / getTotalItems()) * 100);

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold mb-2">Compliance Progress</h3>
            <p className="text-blue-100">
              {getCompletedItems()} of {getTotalItems()} tasks completed
            </p>
          </div>
          <div className="flex items-center gap-3">
            <TrendingUp className="w-8 h-8" />
            <span className="text-4xl font-bold">{completionPercentage}%</span>
          </div>
        </div>
        <div className="w-full bg-blue-800 rounded-full h-4 overflow-hidden">
          <div
            className="bg-white h-full transition-all duration-500 rounded-full"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Checklist Sections */}
      {checklist.map((section) => {
        const sectionCompleted = section.items.filter((item) => item.checked).length;
        const sectionTotal = section.items.length;
        const sectionPercentage = Math.round((sectionCompleted / sectionTotal) * 100);

        return (
          <div key={section.id} className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden">
            <button
              onClick={() => toggleSection(section.id)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <div className="flex items-center gap-3">
                {section.expanded ? (
                  <ChevronDown className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                )}
                <div className="text-left">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{section.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{section.frequency}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  {sectionCompleted}/{sectionTotal} ({sectionPercentage}%)
                </span>
                <div className="w-32 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${sectionPercentage}%` }}
                  />
                </div>
              </div>
            </button>

            {section.expanded && (
              <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700">
                <div className="space-y-2">
                  {section.items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => toggleItem(section.id, item.id)}
                      className={`w-full flex items-start gap-3 p-3 rounded-lg transition-colors ${
                        item.checked
                          ? 'bg-green-50 dark:bg-green-900/20'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {item.checked ? (
                        <CheckSquare className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400 mt-0.5 flex-shrink-0" />
                      )}
                      <div className="text-left flex-1">
                        <span
                          className={`font-medium ${
                            item.checked
                              ? 'text-green-800 dark:text-green-200 line-through'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {item.task}
                        </span>
                        {item.critical && (
                          <span className="ml-2 px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs font-semibold rounded">
                            CRITICAL
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Achievement */}
      {completionPercentage === 100 && (
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg p-8 text-center">
          <CheckSquare className="w-16 h-16 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2">All Tasks Complete!</h3>
          <p className="text-green-100">You've completed all compliance tasks. Great job!</p>
        </div>
      )}
    </div>
  );
}
