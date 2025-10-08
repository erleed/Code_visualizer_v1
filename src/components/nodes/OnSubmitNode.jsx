import { memo } from 'react'
import { Handle, Position } from 'reactflow'

function OnSubmitNode({ data, selected }) {
  const { label, originalData } = data
  const { objectName } = originalData || {}

  return (
    <div className={`custom-node onsubmit-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />

      <div className="custom-node-icon">🚀</div>

      <div className="custom-node-content">
        <div className="custom-node-title">{objectName || label}</div>
        <div className="custom-node-subtitle">onSubmit</div>
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

export default memo(OnSubmitNode)
