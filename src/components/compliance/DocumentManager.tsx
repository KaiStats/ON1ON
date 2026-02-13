import { useState } from 'react';
import { Upload, FileText, Download, Trash2, Eye, CheckCircle } from 'lucide-react';

interface Document {
  id: string;
  name: string;
  type: string;
  category: string;
  uploadDate: string;
  expirationDate?: string;
  size: string;
  url: string;
}

const sampleDocuments: Document[] = [
  {
    id: '1',
    name: 'Health Permit 2024',
    type: 'application/pdf',
    category: 'Health Permit',
    uploadDate: '2024-01-15',
    expirationDate: '2026-01-15',
    size: '2.3 MB',
    url: '#',
  },
  {
    id: '2',
    name: 'Fire Safety Inspection Certificate',
    type: 'application/pdf',
    category: 'Fire Safety',
    uploadDate: '2024-01-20',
    expirationDate: '2026-01-20',
    size: '1.8 MB',
    url: '#',
  },
  {
    id: '3',
    name: 'Vehicle Insurance Policy',
    type: 'application/pdf',
    category: 'Insurance',
    uploadDate: '2024-06-01',
    expirationDate: '2025-06-01',
    size: '890 KB',
    url: '#',
  },
];

const documentCategories = [
  'Health Permit',
  'Business License',
  'Insurance',
  'Vehicle Registration',
  'Propane Certificates',
  'Fire Safety',
  'Other',
];

export default function DocumentManager() {
  const [documents, setDocuments] = useState<Document[]>(sampleDocuments);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = (files: FileList) => {
    const newDoc: Document = {
      id: Date.now().toString(),
      name: files[0].name,
      type: files[0].type,
      category: 'Other',
      uploadDate: new Date().toISOString().split('T')[0],
      size: `${(files[0].size / 1024 / 1024).toFixed(2)} MB`,
      url: URL.createObjectURL(files[0]),
    };
    setDocuments([...documents, newDoc]);
  };

  const deleteDocument = (id: string) => {
    setDocuments(documents.filter((doc) => doc.id !== id));
  };

  const filteredDocuments =
    selectedCategory === 'All'
      ? documents
      : documents.filter((doc) => doc.category === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-6 h-6 text-blue-600" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Total Documents</h3>
          </div>
          <p className="text-3xl font-bold text-blue-600">{documents.length}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Current</h3>
          </div>
          <p className="text-3xl font-bold text-green-600">
            {documents.filter((d) => !d.expirationDate || new Date(d.expirationDate) > new Date()).length}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <Upload className="w-6 h-6 text-purple-600" />
            <h3 className="font-semibold text-slate-900 dark:text-white">Total Storage</h3>
          </div>
          <p className="text-3xl font-bold text-purple-600">5.0 MB</p>
        </div>
      </div>

      {/* Upload Area */}
      <div
        className={`bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8 border-2 border-dashed transition-colors ${
          dragActive
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : 'border-slate-300 dark:border-slate-600'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="text-center">
          <Upload className="w-16 h-16 mx-auto mb-4 text-slate-400" />
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            Upload Documents
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            Drag and drop files here, or click to browse
          </p>
          <input
            type="file"
            id="file-upload"
            className="hidden"
            onChange={handleFileInput}
            accept=".pdf,.jpg,.jpeg,.png"
            multiple
          />
          <label
            htmlFor="file-upload"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors font-medium"
          >
            Select Files
          </label>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
            Supported formats: PDF, JPG, PNG (Max 10MB per file)
          </p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedCategory === 'All'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
            }`}
          >
            All Documents
          </button>
          {documentCategories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Documents List */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
        {filteredDocuments.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400">No documents found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-700">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">
                    Document Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">
                    Upload Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">
                    Expiration
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">
                    Size
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {filteredDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <span className="font-medium text-slate-900 dark:text-white">{doc.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium">
                        {doc.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                      {new Date(doc.uploadDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {doc.expirationDate ? (
                        new Date(doc.expirationDate) > new Date() ? (
                          <span className="text-green-600 dark:text-green-400">
                            {new Date(doc.expirationDate).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="text-red-600 dark:text-red-400 font-semibold">Expired</span>
                        )
                      ) : (
                        <span className="text-slate-400">N/A</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{doc.size}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded transition-colors"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteDocument(doc.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
