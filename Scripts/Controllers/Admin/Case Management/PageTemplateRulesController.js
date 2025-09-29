lssMvcApp.controllerProvider.register("PageTemplateRuleCtrl", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', '$timeout', function ($scope, commonLssService, $http, $stateParams, $state, $timeout) {
    updateTokens();

    //$scope.Labels = GetScreenLocalizationLabels("DocumentHeader");

    $scope.templateId = commonLssService.getLetterFormatState().obj.templateID;
    var localeId = commonLssService.getLetterFormatState().obj.localeId;

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;
    var flag = false;
    var divflag = false;
    var ddlDivId = 0;
    var objPhaseTask = null;
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.PagetemplateRuleGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Page Rule template Export', 'PagetemplateRuleGrid'));

    $scope.PageTemplateRuleSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {

                $.ajax({
                    url: getTemplateRulegridAPI,
                    dataType: "json",
                    data: {
                        Envid: Env,
                        templateid: $scope.templateId,
                        localeId:localeId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                       
                        for (i = 0; i < result.length; i++)
                        {
                            if (result[i].UserGrp.UserGroupID == 0)
                            {
                                result[i].UserGrp.UserGroupCD = 'ALL'
                            }
                            if (result[i].MatterStatus.MATTER_STATUS_ID == 0) {
                                result[i].MatterStatus.CASE_STATUS_DESC = 'ALL'
                            }
                            if (result[i].DivisionSearch.DivisionID == 0) {
                                result[i].DivisionSearch.Division = 'ALL DIVISIONS'
                            }
                            if (result[i].DivisionOffice.DivisionOfficeID == 0) {
                                result[i].DivisionOffice.DivisionOfficeName = 'ALL DIVISION OFFICES'
                            }
                        }
                        options.success(result);
                        $(".k-grid-add").bind('click', function () {
                            flag = true;
                            divflag = true;
                        })
                    },
                    error: function (result) {
                    }
                });
            },

            create: function (options) {
             
                preventAction = false;
                $.ajax({
                    url: addpageFamilyTemplateRuleAPI,
                    dataType: "json",
                    data: {
                        Envid: Env,
                        _templateID: $("#Templateddl").data("kendoDropDownList").value(),
                        userGroupID: $("#UserGrp").data("kendoDropDownList").value(),
                        matterStatusID: $("#MatterStatus").data("kendoDropDownList").value(),
                        divisionID: $("#DivisionSearch").data("kendoDropDownList").value(),
                        divisionOfficeID: $("#DivisionOfficeId").data("kendoDropDownList").value()
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if(result == 1)
                        {
                            bootbox.alert({
                                message: 
                                  $scope.Labels.DuplicateMsg,
                                title: $scope.Labels.Error
                            });
                        }
                        
                        else {
                            var grid = $("#PagetemplateRuleGrid").data("kendoGrid")
                            grid.dataSource.read();
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    },
                    error: function (result) {
                       
                    }
                });

            },
            update: function (options) {

                preventAction = false;
                $.ajax({
                    url: updatepageFamilyTemplateRuleAPI,
                    dataType: "json",
                    data: {
                        Envid: Env,
                        templateAppId: options.data.ID,
                        _templateID: options.data.TEMPLATE_ID,
                        userGroupID: $("#UserGrp").data("kendoDropDownList").value(),
                        matterStatusID: $("#MatterStatus").data("kendoDropDownList").value(),
                        divisionID: $("#DivisionSearch").data("kendoDropDownList").value(),
                        divisionOfficeID: $("#DivisionOfficeId").data("kendoDropDownList").value()
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                      
                        if (result == 1) {
                            bootbox.alert({
                                message:
                                    $scope.Labels.MsgAlreadyExists,
                                title: $scope.Labels.Error
                            });
                        }
                      
                        else {
                            var grid = $("#PagetemplateRuleGrid").data("kendoGrid")
                            grid.dataSource.read();
                        }
                    },
                    error: function (result) {
                       
                    }
                });

            },


        },

        schema: {
            model: {
                id: "ID",
                fields: {
                    ID: {
                        type: "number"
                    },
                    UserGrp: {},
                    MatterStatus: {},
                    DivisionSearch: {},
                    DivisionOffice: {}
                  
                }
            }
        },
        pageSize: $scope.PagetemplateRuleGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        },
    });

    $scope.PagetemplateRuleGridOptions.dataSource = $scope.PageTemplateRuleSource;

    $scope.PagetemplateRuleGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.PagetemplateRuleGridOptions.dataBound = datalength;
    $scope.PagetemplateRuleGridOptions.autobind = true;
    $scope.PagetemplateRuleGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
   
    
    $scope.PagetemplateRuleGridOptions.columns = [
        
                { field: "ID", title: "ID", hidden: true, menu: false },
                { field: "TEMPLATE_ID", title: "TEMPLATE_ID", hidden: true, menu: false },
                { field: "UserGrp.UserGroupID", title: "UserGroupID", template: "#=UserGrp.UserGroupID#", hidden: true, menu: false },
                { field: "UserGrp.UserGroupCD", title: $scope.Labels.GrdColUserGroupCD, template: "#=UserGrp.UserGroupCD#", editor: UsergrpDropDownEditor },

                { field: "MatterStatus.MATTER_STATUS_ID", title: "MATTER_STATUS_ID", template: "#=MatterStatus.MATTER_STATUS_ID#", hidden: true, menu: false },
                { field: "MatterStatus.CASE_STATUS_DESC", title:$scope.Labels.GrdColMatterStatusCD , template: "#=MatterStatus.CASE_STATUS_DESC#", editor: MatterStatusDropDownEditor },

                { field: "DivisionSearch.DivisionID", title: "DivisionSearch", template: "#=DivisionSearch.DivisionID#", hidden: true, menu: false },
                { field: "DivisionSearch.Division", title: $scope.Labels.GrdColDivision, template: "#=DivisionSearch.Division#", editor: divisionDropDownEditor },

                { field: "DivisionOffice.DivisionOfficeID", title: "DivisionOfficeID", template: "#=DivisionOffice.DivisionOfficeID#", hidden: true, menu: false },
                { field: "DivisionOffice.DivisionOfficeName", title: $scope.Labels.GrdColDivisionOffice, template: "#=DivisionOffice.DivisionOfficeName#", editor: divisionofficeDropDownEditor },
              

                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "" }
    ];

    $scope.PagetemplateRuleGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.PagetemplateRuleGridOptions.cancel = function () {
        preventAction = false;
    };

 
    

    $scope.PagetemplateRuleGridOptions.edit = function (e) {

        preventAction = true;
        if (e.model.isNew() !== true) {
            flag = false;
            objPhaseTask =
                    {
                        usergrpCd: e.model.UserGrp.UserGroupID,
                        matterstatuscd: e.model.MatterStatus.MATTER_STATUS_ID,
                        division: e.model.DivisionSearch.DivisionID,
                        divisionOffice: e.model.DivisionOffice.DivisionOfficeID

                    }

        }
        else {
            objPhaseTask = null;
       }
    }

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Page Rule template  Export', 'PagetemplateRuleGrid');

    }

    
    //Locale ddl Data
    $scope.getLocaleData = function () {
        
        $http({
            method: 'GET',

            url: getLocaleDataAPI,
            params: {
                iEnvId: Env,
            }

        }).success(function (data) {
            $scope.Locale = [{ LOCALE_ID: 0, CULTURE_NAME :'ALL'}];
            angular.forEach(data, function (Pagevalue, Pagekey) {
                $scope.Locale.push({
                    LOCALE_ID: Pagevalue.LOCALE_ID,
                    CULTURE_NAME: Pagevalue.CULTURE_NAME
                });

            });

           

        }).error(function (data) {

        });


    }

    $scope.getLocaleData();

    $scope.bindcultureddl = function(e)
    {
        $("#Cultureddl").val("").data("kendoDropDownList").text("");
        var dropdownlist = $("#Cultureddl").data("kendoDropDownList");
        dropdownlist.value(localeId);
       
    }

    $scope.CultureddlChange = function () {

        localeId = $("#Cultureddl").val();
        var child = $('#Templateddl').data().kendoDropDownList;
        child.enable(true);
        $("#Templateddl").val("").data("kendoDropDownList").text("");

        $scope.TemplateList();
        $scope.templateId = commonLssService.getLetterFormatState().obj.templateID;
        var grid = $("#PagetemplateRuleGrid").data("kendoGrid")
        grid.dataSource.read();


    }

    $scope.templateddlChange = function () { 
        $scope.templateId = $('#Templateddl').val();
      
        localeId = $("#Cultureddl").val();
        var grid = $("#PagetemplateRuleGrid").data("kendoGrid")
        grid.dataSource.read();
    }
    $scope.TemplateList = function () {
       
        $http({
            method: 'GET',

            url: getTemplateForLocaleAPI,
            params: {
                Envid: Env,
                localeId: localeId
            }

        }).success(function (data) {
            $scope.templateData = data;



        }).error(function (data) {

        });


    }

    $scope.TemplateList();

    $scope.bindtemplateddl = function (e) {
        $("#Templateddl").val("").data("kendoDropDownList").text("");
        var dropdownlist = $("#Templateddl").data("kendoDropDownList");
        dropdownlist.value($scope.templateId);
    }


   
    function UsergrpDropDownEditor(container, options) {
        var userGroupId;
        if (options.model.UserGrp != "") {
            userGroupId = options.model.UserGrp.UserGroupID;
        }
        else {
            userGroupId = 0;
        }
        $('<input id="UserGrp" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "UserGroupCD",
                                dataValueField: "UserGroupID",
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getTemplateuserGrpAPI,
                                            data: {
                                                Envid: Env
                                            }

                                        }
                                    },
                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            UserGroupID: 0, UserGroupCD: 'ALL'
                                        });
                                    }
                                },
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#UserGrp').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.UserGroupID === userGroupId;
                                        });
                                    });

                                    if (flag) {
                                        $('#UserGrp').data('kendoDropDownList').select(0);
                                    }
                                }
                            });
    }

   

   
    function MatterStatusDropDownEditor(container, options) {
        var matterStatus;
        if (options.model.MatterStatus != "") {
            matterStatus = options.model.MatterStatus.MATTER_STATUS_ID;
        }
        else {
            matterStatus = 0;
        }
        $('<input id="MatterStatus" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "CASE_STATUS_DESC",
                                dataValueField: "MATTER_STATUS_ID",
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getTemplateCompDataAPI,
                                            data: {
                                                Envid: Env,
                                            }

                                        }
                                    },
                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            MATTER_STATUS_ID: 0, CASE_STATUS_DESC: 'ALL'
                                        });
                                    }
                                },
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#MatterStatus').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.MATTER_STATUS_ID === matterStatus;
                                        });
                                    });

                                    if (flag) {
                                        $('#MatterStatus').data('kendoDropDownList').select(0);
                                    }
                                }
                            });
    }

    function divisionDropDownEditor(container, options) {
        var ddlDivId;
        if (options.model.DivisionSearch != "")
        {
            ddlDivId = options.model.DivisionSearch.DivisionID;
        }
        else {
            ddlDivId = 0;
            }
        $('<input id="DivisionSearch" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "Division",
                                dataValueField: "DivisionID",
                                serverFiltering: true,
                                change: function () {
                                    loadDivisionOffice()

                                },
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getLetterFormatDivisionDataAPI,
                                            data: {
                                                Envid: Env,
                                                Empid: EmployeeId
                                            }

                                        }
                                    },

                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            Division: "ALL DIVISIONS", DivisionID: 0
                                        });
                                    }

                                },
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#DivisionSearch').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.DivisionID === ddlDivId;
                                        });
                                        loadDivisionOffice();
                                    });

                                    if (flag) {
                                        $('#DivisionSearch').data('kendoDropDownList').select(0);
                                    }
                                }
                            });
       
    }
    
    

    function divisionofficeDropDownEditor(container, options) {
        var divisionOfficeId;
        if (options.model.DivisionOffice != "") {
            divisionOfficeId = options.model.DivisionOffice.DivisionOfficeID;
        }
        else {
            divisionOfficeId = 0;
        }
        $('<input id="DivisionOfficeId" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "DivisionOfficeName",
                                dataValueField: "DivisionOfficeID",
                                serverFiltering: true,
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getTemplateDivofficeDataAPI,
                                            data: {
                                                Envid: Env,
                                                divId: ddlDivId,
                                                empId: EmployeeId
                                            }

                                        }
                                    },

                                    requestEnd: function (e) {

                                        e.response.unshift({
                                            DivisionOfficeID: 0, DivisionOfficeName: 'ALL DIVISION OFFICES'
                                        });
                                    }

                                },
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#DivisionOfficeId').data('kendoDropDownList').select(function (dataItem) {
                                            
                                            return dataItem.DivisionOfficeID === divisionOfficeId;
                                        });
                                    });

                                    if (flag) {
                                        $('#DivisionOfficeId').data('kendoDropDownList').select(0);
                                    }
                                }
                            });
    }

    function loadDivisionOffice(e) {
      
       
        var parentdivId = $("#DivisionSearch").val();
        var child = $('#DivisionOfficeId').data().kendoDropDownList;
        child.enable(true);
        $("#DivisionOfficeId").val("").data("kendoDropDownList").text("");

        var opportunity = $("#DivisionOfficeId").data("kendoDropDownList");
        opportunity.dataSource.read({
            Envid: Env,
            divId: parentdivId,
            empId: EmployeeId
        });
       
       
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.DeleteConfirmMsg + dataItem.UserGrp.UserGroupCD + ")",
            title: "Alert",
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        var ID = dataItem.ID;
                        $.ajax({
                            url: deletepageFamilyTemplateRuleAPI,
                            data: {
                                Envid: Env,
                                templateAppId: ID

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#PagetemplateRuleGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No,
                    callback: function () {

                    }
                }
            }
        });

    }

    $scope.Pagetemplatepage = function()
    {
        commonLssService.PanelId = 'PageTemplateMaintenance';
        commonLssService.SysName = "Page Template Maintenance";
    }
}]);