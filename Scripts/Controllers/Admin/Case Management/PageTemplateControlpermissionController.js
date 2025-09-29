lssMvcApp.controllerProvider.register("PageTemplateControlpermissionCtrl", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', '$timeout', function ($scope, commonLssService, $http, $stateParams, $state, $timeout) {
    updateTokens();

    $scope.Labels = commonLssService.getCurrentLabels();
    
    var templateId = commonLssService.getLetterFormatState().obj.templateID;
    var localeId = commonLssService.getLetterFormatState().obj.localeId;
    $scope.localeName = commonLssService.getLetterFormatState().obj.localeName;
    var PageId = commonLssService.getLetterFormatState().obj.PageId;
  
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;
    

    $scope.PagetemplateControlpermissionGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Page template Control Export', 'PagetemplateControlpermissionGrid'));

    $scope.PageTemplateRuleSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {
                $timeout(function () {
                  PageId = $("#Pageddl").data("kendoDropDownList").value();
                $scope.ControlId = $scope.ControlId === undefined ? '' : $scope.ControlId;
                $scope.ControlName = $scope.ControlName === undefined ? '' : $scope.ControlName;
                $.ajax({
                    url: getPageTemplateControlPermissionAPI,
                    dataType: "json",
                    data: {
                        Envid: Env,
                        templateId:templateId,
                        templatePageId: PageId,
                        txtControlID: $scope.ControlId.trim(),
                        txtControlName: $scope.ControlName.trim()
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
                }, 500);
            },

            create: function (options) {
              
            },
            update: function (options) {

                preventAction = false;
              
                $.ajax({
                    url: updatePageTemplateControlPermissionAPI,
                    dataType: "json",
                    data: {
                        Envid: Env,
                        templatepermId: options.data.ID,
                        templateId: $("#Templateddl").data("kendoDropDownList").value(),
                        pageControlID: options.data.PAGE_CONTROL_ID,
                        editState: $("#editstateddl").data("kendoDropDownList").value(),
                        txtControl: options.data.Control_text
                       
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        var grid = $("#PagetemplateControlpermissionGrid").data("kendoGrid")
                        grid.dataSource.read();
                    },
                    error: function (result) {
                       
                    }
                });

            }


        },

        schema: {
            model: {
                id: "ID",
                fields: {
                    //ID: {
                    //    type: "number"
                    //},
                    TEMPLATE_ID: {},
                    PAGE_CONTROL_ID: {},
                    EDIT_STATE_CD: {},
                    CONTROL_ID: {editable:false},
                    CONTROL_NAME: { editable: false},
                    PAGE_ID: {},
                    PAGE_NAME: {},
                    Control_text: {}
                  
                }
            }
        },
        pageSize: $scope.PagetemplateControlpermissionGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        },
    });

    $scope.PagetemplateControlpermissionGridOptions.dataSource = $scope.PageTemplateRuleSource;


    $scope.PagetemplateControlpermissionGridOptions.dataBound = datalength;
    $scope.PagetemplateControlpermissionGridOptions.autobind = true;
    $scope.PagetemplateControlpermissionGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
   
    
    $scope.PagetemplateControlpermissionGridOptions.columns = [
        
                { field: "ID", title: "ID", hidden: true, menu: false },
                { field: "TEMPLATE_ID", title: "TEMPLATE_ID", hidden: true, menu: false },
                { field: "PAGE_CONTROL_ID", title: "PAGE_CONTROL_ID", hidden: true, menu: false },
              

                { field: "CONTROL_ID", title: $scope.Labels.GrdColControlId },
                { field: "CONTROL_NAME", title: $scope.Labels.GrdColControlName },
                { field: "EDIT_STATE_CD", title: $scope.Labels.GrdColControlEditState, editor: EditStateDropDownEditor },
                { field: "PAGE_ID", title: "PAGE_ID", hidden: true, menu: false },
                { field: "PAGE_NAME", title: "PAGE_NAME", hidden: true, menu: false },

                { field: "Control_text", title: $scope.Labels.GrdColControlControlText },
                
              

                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }], title: "" }
    ];

    $scope.PagetemplateControlpermissionGridOptions.saveChanges = function () {
       
        preventAction = false;
    };
    $scope.PagetemplateControlpermissionGridOptions.cancel = function () {
        preventAction = false;
    };

 


    $scope.PagetemplateControlpermissionGridOptions.edit = function (e) {
       
        preventAction = true;
        
    }

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Page Control Permission Export', 'PagetemplateControlpermissionGrid');

    }

    

    //Template ddl Data
    $scope.getTemplateData = function () {
        
        $http({
            method: 'GET',

            url: getPageTemplateControlIddropdownDataAPI,
            params: {
                Envid: Env,
            }

        }).success(function (data) {
            $scope.Temlate = data.Table;
          

        }).error(function (data) {

        });


    }

    $scope.getTemplateData();

    $scope.bindtemplateddl = function(e)
    {
        $("#Templateddl").val("").data("kendoDropDownList").text("");
        var dropdownlist = $("#Templateddl").data("kendoDropDownList");
        dropdownlist.value(templateId);
       
    }

    $scope.templateddlChange = function () {

        templateId = $("#Templateddl").val();
        var child = $('#Pageddl').data().kendoDropDownList;
        child.enable(true);
        $("#Pageddl").val("").data("kendoDropDownList").text("");

        $scope.PageDataList();
      
    }

    
    $scope.PageDataList = function () {
       
        $.ajax({
            url: getPageTemplatePagedropdownDataAPI,
            dataType: "json",
            data: {
                Envid: Env,
                templateId: templateId
            },
            async: false,
            success: function (data) {
                $scope.pageData = data.Table;
            }
        })


    }

    $scope.PageDataList();

    $scope.bindpageddl = function (e) {
        $("#Pageddl").val("").data("kendoDropDownList").select(0);
    }



    $scope.SearchTemplateData = function()
    {
        templateId = $("#Templateddl").data("kendoDropDownList").value();
        PageId = $("#Pageddl").data("kendoDropDownList").value();
       
        var grid = $("#PagetemplateControlpermissionGrid").data("kendoGrid")
        grid.dataSource.read();
    }

    $scope.ClearTemplateData = function()
    {
         templateId = commonLssService.getLetterFormatState().obj.templateID;
        
         $scope.ControlId = "";
         $scope.ControlName = "";
         var grid = $("#PagetemplateControlpermissionGrid").data("kendoGrid")
         grid.dataSource.read();
    }

    $scope.editState = [{
        EDIT_STATE_CD: "Read", Edit_State: "R" },
        {EDIT_STATE_CD: "Write", Edit_State: "W"},
        {EDIT_STATE_CD: "Hide", Edit_State: "H"},
        {EDIT_STATE_CD: "Label", Edit_State: "L"},
        { EDIT_STATE_CD: "Required", Edit_State: "Q" }
   ]


    function EditStateDropDownEditor(container, options) {
        $('<input id="editstateddl" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: false,
                                dataTextField: "EDIT_STATE_CD",
                                dataValueField: "Edit_State",
                                dataSource: $scope.editState,
                            })
    }


    $scope.Pagetemplatepage = function()
    {
        commonLssService.PanelId = 'PageTemplateMaintenance';
        commonLssService.SysName = "Page Template Maintenance";
    }
}]);