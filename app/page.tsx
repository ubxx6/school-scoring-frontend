'use client';

import React, { useState, useRef } from 'react';
import { useScore } from '../context/ScoreContext';
import ClassList from '../components/ClassList';
import ScoreAdjustmentModal from '../components/ScoreAdjustmentModal';
import HistoryModal from '../components/HistoryModal';
import * as XLSX from 'xlsx';

export default function Home() {
  const { classes, addScore, subtractScore, getClassHistory, exportData, importData, resetAllScores } = useScore();
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // 文件输入引用和导入状态管理
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  // 处理导入按钮点击
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result as ArrayBuffer;
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const importedClasses = XLSX.utils.sheet_to_json<{id: string; name: string; grade: string; totalScore: number; ranking: number; lastUpdated: string}>(worksheet, {
          header: ['id', 'name', 'grade', 'totalScore', 'ranking', 'lastUpdated'],
          range: 1
        });

        if (!Array.isArray(importedClasses) || importedClasses.length === 0) {
          throw new Error('数据格式不正确，无法解析班级数据');
        }

        importData({ classes: importedClasses, history: {} });
        setImportStatus('success');
        setStatusMessage('Excel数据导入成功！');
      } catch (error) {
        setImportStatus('error');
        setStatusMessage(`Excel数据导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
      } finally {
        // 3秒后重置状态
        setTimeout(() => {
          setImportStatus('idle');
          setStatusMessage('');
        }, 3000);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // 获取选中的班级信息
  const selectedClass = classes.find(cls => cls.id === selectedClassId);

  // 处理积分调整
  const handleAdjustScore = (classId: string) => {
    setSelectedClassId(classId);
    setShowAdjustModal(true);
  };

  // 处理查看历史记录
  const handleViewHistory = (classId: string) => {
    setSelectedClassId(classId);
    setShowHistoryModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 页面头部 */}
      <header className="fixed top-0 left-0 right-0 bg-blue-600 text-white py-6 px-4 shadow-md z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">江边小学班级积分榜</h1>
          </div>
          <div className="flex space-x-3 mt-4 md:mt-0">
            <button 
              onClick={exportData}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              导出数据
            </button>
            <button 
              onClick={handleImportClick}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              导入数据
            </button>
            <button 
              onClick={resetAllScores}
              className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              重置积分
            </button>
            <input 
              ref={fileInputRef}
              type="file"
              accept=".xlsx, .xls"
              onChange={handleFileChange}
              className="hidden"
            />
            {importStatus === 'success' && (
              <div className="bg-green-100 text-green-800 px-3 py-1 rounded-md text-sm">
                {statusMessage}
              </div>
            )}
            {importStatus === 'error' && (
              <div className="bg-red-100 text-red-800 px-3 py-1 rounded-md text-sm">
                {statusMessage}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="max-w-full mx-auto px-4 sm:px-8 py-6 flex-1 mt-24 h-[calc(100vh-112px)]">
        {/* 班级列表 */}
        <div className="h-full w-full flex flex-col">
          <h2 className="text-2xl sm:text-3xl font-semibold text-gray-800 mb-4 sm:mb-6 text-center">班级积分排名</h2>
          
          {classes.length === 0 ? (
            <div className="bg-white rounded-lg shadow-lg p-8 sm:p-12 text-center text-gray-500 h-full flex items-center justify-center">
              没有找到班级
            </div>
          ) : (
            <div className="flex-1 w-full">
              <ClassList 
                classes={classes} 
                onViewHistory={handleViewHistory}
                onAdjustScore={handleAdjustScore}
              />
            </div>
          )}
        </div>
      </main>

      {/* 积分调整模态框 */}
      {selectedClass && (
        <ScoreAdjustmentModal
          isOpen={showAdjustModal}
          onClose={() => setShowAdjustModal(false)}
          className={selectedClass}
          onAddScore={addScore}
          onSubtractScore={subtractScore}
        />
      )}

      {/* 历史记录模态框 */}
      {selectedClass && (
        <HistoryModal
          isOpen={showHistoryModal}
          onClose={() => setShowHistoryModal(false)}
          className={selectedClass.name}
          records={getClassHistory(selectedClass.id)}
        />
      )}
    </div>
  );
}
