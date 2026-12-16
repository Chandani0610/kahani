if(NOT TARGET ReactAndroid::hermestooling)
add_library(ReactAndroid::hermestooling SHARED IMPORTED)
set_target_properties(ReactAndroid::hermestooling PROPERTIES
    IMPORTED_LOCATION "C:/Users/Chandani/.gradle/caches/8.14.3/transforms/9af83ee905de9d26c4d045197aa0d482/transformed/react-android-0.86.0-release/prefab/modules/hermestooling/libs/android.arm64-v8a/libhermestooling.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/Chandani/.gradle/caches/8.14.3/transforms/9af83ee905de9d26c4d045197aa0d482/transformed/react-android-0.86.0-release/prefab/modules/hermestooling/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

if(NOT TARGET ReactAndroid::jsi)
add_library(ReactAndroid::jsi SHARED IMPORTED)
set_target_properties(ReactAndroid::jsi PROPERTIES
    IMPORTED_LOCATION "C:/Users/Chandani/.gradle/caches/8.14.3/transforms/9af83ee905de9d26c4d045197aa0d482/transformed/react-android-0.86.0-release/prefab/modules/jsi/libs/android.arm64-v8a/libjsi.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/Chandani/.gradle/caches/8.14.3/transforms/9af83ee905de9d26c4d045197aa0d482/transformed/react-android-0.86.0-release/prefab/modules/jsi/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

if(NOT TARGET ReactAndroid::reactnative)
add_library(ReactAndroid::reactnative SHARED IMPORTED)
set_target_properties(ReactAndroid::reactnative PROPERTIES
    IMPORTED_LOCATION "C:/Users/Chandani/.gradle/caches/8.14.3/transforms/9af83ee905de9d26c4d045197aa0d482/transformed/react-android-0.86.0-release/prefab/modules/reactnative/libs/android.arm64-v8a/libreactnative.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/Chandani/.gradle/caches/8.14.3/transforms/9af83ee905de9d26c4d045197aa0d482/transformed/react-android-0.86.0-release/prefab/modules/reactnative/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

