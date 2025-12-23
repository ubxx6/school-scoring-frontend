'use client';

import React, { useRef, useState } from 'react';
import { ScoreRecord, ClassInfo } from '../types';
import * as XLSX from 'xlsx';

interface DataManagerProps {
  onExport: () => void;
  onImport: (data: any) => void;
}

const DataManager: React.FC<DataManagerProps> = ({ onExport, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = event.target?.result as ArrayBuffer;
        const workbook = XLSX.read(data, { type: 'array' });
        
        // 获取第一个工作表
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // 解析班级数据
        const classes = XLSX.utils.sheet_to_json<ClassInfo>(worksheet, {
          header: ['id', 'name', 'grade', 'totalScore', 'ranking', 'lastUpdated'],
          range: 1 // 从第二行开始解析（跳过表头）
        });
        
        // 验证数据结构
        if (!Array.isArray(classes) || classes.length === 0) {
          throw new Error('数据格式不正确，无法解析班级数据');
        }

        // 构造导入数据结构
        const importData = {
          classes: classes.map(cls => ({
            ...cls,
            totalScore: Number(cls.totalScore),
            ranking: Number(cls.ranking)
          })),
          history: {} // Excel导入暂不支持历史记录，后续可以扩展
        };

        onImport(importData);
        setImportStatus('success');
        setStatusMessage('Excel数据导入成功！');
        
        // 重置文件输入
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }

        // 3秒后重置状态
        setTimeout(() => {
          setImportStatus('idle');
          setStatusMessage('');
        }, 3000);
      } catch (error) {
        setImportStatus('error');
        setStatusMessage(`Excel数据导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
        
        // 3秒后重置状态
        setTimeout(() => {
          setImportStatus('idle');
          setStatusMessage('');
        }, 3000);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-3 mb-6">
      <div className="flex-1 bg-white rounded-lg shadow-md p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-3">数据管理</h3>
        <div className="space-y-3">
          <div>
            <button
              onClick={onExport}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              导出Excel
            </button>
            <span className="ml-2 text-sm text-gray-500">导出班级数据到Excel文件</span>
          </div>
          
          <div>
            <button
              onClick={handleImportClick}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              导入Excel
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".xlsx, .xls"
              className="hidden"
            />
            <span className="ml-2 text-sm text-gray-500">导入Excel格式的班级数据</span>
          </div>
        </div>

        {importStatus !== 'idle' && (
          <div className={`mt-3 p-2 rounded-md text-sm ${importStatus === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {statusMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default DataManager;
