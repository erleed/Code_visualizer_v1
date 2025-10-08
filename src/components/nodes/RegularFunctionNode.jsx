import { memo } from 'react'
import { Handle, Position } from 'reactflow'

function RegularFunctionNode({ data, selected }) {
  const { label, originalData } = data
  const params = originalData?.params || []
  const paramCount = params.length

  return (
    <div className={`custom-node regular-function-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />

      <div className="custom-node-icon">📦</div>

      <div className="custom-node-content">
        <div className="custom-node-title">{label}</div>
        {paramCount > 0 && (
          <div className="custom-node-subtitle">
            {paramCount} parameter{paramCount !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

export default memo(RegularFunctionNode)
