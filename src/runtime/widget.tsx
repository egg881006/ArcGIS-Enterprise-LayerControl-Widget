import React, { useEffect, useState, useRef } from 'react'
import { AllWidgetProps } from 'jimu-core'
import { MapViewManager } from 'jimu-arcgis'
import { Select, Option, Slider, Button } from 'jimu-ui'
import { loadModules } from 'esri-loader'

const LayerControlWidget = (props: AllWidgetProps<any>) => {
  const [activeLayers, setActiveLayers] = useState<__esri.Layer[]>([])
  const [hiddenLayers, setHiddenLayers] = useState<__esri.Layer[]>([])
  const [mapReady, setMapReady] = useState(false)
  
  const sceneViewRef = useRef<__esri.SceneView | null>(null)
  const reactiveUtilsRef = useRef<any>(null)

  useEffect(() => {
    const initView = async () => {
      // 這裡一樣用你成功的 MapViewManager 邏輯
      const views = MapViewManager.getInstance().getAllJimuMapViews()
      const jimuMapView = Object.values(views)[0]
      const view = jimuMapView?.view as __esri.SceneView

      if (view) {
        sceneViewRef.current = view
        const [reactiveUtils] = await loadModules(['esri/core/reactiveUtils'])
        reactiveUtilsRef.current = reactiveUtils

        // 核心連動：只要地圖上任何圖層的 visible 改變，就重新掃描全圖層
        reactiveUtils.watch(
          () => view.map.allLayers.toArray().map(l => l.visible),
          () => refreshLists(view)
        )

        setMapReady(true)
        refreshLists(view)
      }
    }
    initView()
  }, [])

  // 動態刷新：不設白名單，直接抓取地圖上所有的圖層
  const refreshLists = (view: __esri.SceneView) => {
    if (!view?.map) return
    
    // 取得所有具備標題且不是群組的圖層
    const all = view.map.allLayers
      .filter(l => l.title && l.type !== "group" && l.listMode !== "hide")
      .toArray()

    setActiveLayers(all.filter(l => l.visible))
    setHiddenLayers(all.filter(l => !l.visible))
  }

  const handleToggle = (layerId: string, visible: boolean) => {
    const view = sceneViewRef.current
    if (!view) return
    const layer = view.map.findLayerById(layerId)
    if (layer) {
      layer.visible = visible
      // 這裡不需手動 refresh，因為上面的 watch 會自動偵測並觸發 refreshLists
    }
  }

  const [, setTick] = useState(0)
  const forceUpdate = () => setTick(t => t + 1)

  return (
    <div className="layer-control-widget" style={{ padding: '15px', height: '100%', overflowY: 'auto', background: '#fff' }}>
      {!mapReady ? (
        <div className="text-center">正在偵測場景圖層中...</div>
      ) : (
        <>
          <h6 className="mb-3 font-weight-bold" style={{ color: '#005e95' }}>全圖層控制面板</h6>
          
          <Select 
            placeholder="+ 開啟新圖層" 
            className="mb-3"
            onChange={(e) => handleToggle(e?.target?.value || e, true)}
          >
            {hiddenLayers.map(l => (
              <Option key={l.id} value={l.id}>{l.title}</Option>
            ))}
          </Select>

          <div className="active-list">
            {activeLayers.length === 0 && (
              <div className="text-center text-muted p-4" style={{ border: '1px dashed #ddd', borderRadius: '4px' }}>
                目前地圖上沒有開啟的圖層
              </div>
            )}
            {activeLayers.slice().reverse().map(layer => (
              <div key={layer.id} className="card p-2 mb-2 shadow-sm border-0 bg-light">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span style={{ fontSize: '13px', fontWeight: 'bold' }}>{layer.title}</span>
                  <Button 
                    size="sm" 
                    type="tertiary" 
                    onClick={() => handleToggle(layer.id, false)}
                    style={{ padding: '0 5px' }}
                  >
                    ✕
                  </Button>
                </div>
                <Slider 
                  min={0} max={1} step={0.01}
                  value={layer.opacity}
                  onChange={(e) => {
                    const val = parseFloat(e?.target?.value || e)
                    layer.opacity = val
                    forceUpdate()
                  }}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default LayerControlWidget