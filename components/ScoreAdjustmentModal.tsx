'use client';

import React, { useState } from 'react';
import { ClassInfo } from '../types';

interface ScoreAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  className: ClassInfo;
  onAddScore: (classId: string, score: number, reason: string, operator: string) => void;
  onSubtractScore: (classId: string, score: number, reason: string, operator: string) => void;
}

const ScoreAdjustmentModal: React.FC<ScoreAdjustmentModalProps> = ({
  isOpen,
  onClose,
  className,
  onAddScore,
  onSubtractScore,
}) => {
  const [score, setScore] = useState<number>(1);
  const [reason, setReason] = useState<string>('');
  const [operator, setOperator] = useState<string>('');
  const [scoreType, setScoreType] = useState<'add' | 'subtract'>('add');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!score || !reason.trim() || !operator.trim()) {
      alert('请填写完整信息');
      return;
    }

    if (scoreType === 'add') {
      onAddScore(className.id, score, reason, operator);
    } else {
      onSubtractScore(className.id, score, reason, operator);
    }

    // 重置表单
    setScore(1);
    setReason('');
    setOperator('');
    setScoreType('add');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-blue-600 px-4 py-3 flex justify-between items-center">
          <h3 className="text-lg font-medium text-white">
            调整 {className.name} 积分
          </h3>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-4 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              班级
            </label>
            <input
              type="text"
              value={className.name}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              当前积分
            </label>
            <input
              type="text"
              value={className.totalScore}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              操作类型
            </label>
            <div className="flex space-x-4">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="scoreType"
                  value="add"
                  checked={scoreType === 'add'}
                  onChange={() => setScoreType('add')}
                  className="form-radio h-4 w-4 text-blue-600"
                />
                <span className="ml-2 text-sm text-gray-700">增加积分</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  name="scoreType"
                  value="subtract"
                  checked={scoreType === 'subtract'}
                  onChange={() => setScoreType('subtract')}
                  className="form-radio h-4 w-4 text-red-600"
                />
                <span className="ml-2 text-sm text-gray-700">扣除积分</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              积分值
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={score}
              onChange={(e) => setScore(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              调整原因
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入积分调整原因"
              required
            ></textarea>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              操作人
            </label>
            <input
              type="text"
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入操作人姓名"
              required
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              取消
            </button>
            <button
              type="submit"
              className={`px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 ${scoreType === 'add' ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500' : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'}`}
            >
              {scoreType === 'add' ? '增加积分' : '扣除积分'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScoreAdjustmentModal;
