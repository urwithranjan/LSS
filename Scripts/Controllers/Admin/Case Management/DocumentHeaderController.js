lssMvcApp.controllerProvider.register("DocumentHeaderCtrl", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', function ($scope, commonLssService, $http, $stateParams, $state) {
    updateTokens();
    
    $scope.Labels = commonLssService.getCurrentLabels();   

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;

    $scope.documentHeaderOptsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Document Headers Export', 'documentHeaderOptsGrid'));

    $scope.documentHeaderOptsSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {
                
                $.ajax({
                    url: getAllDocumentTypeTempatesAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },

            create: function (options) {
                preventAction = false;
                var letterTypeDivLobId = 0,
                letterTypeId = $("#docType").data("kendoDropDownList").value(),
                lobCd = $("#LOBCombo").data("kendoDropDownList").value(),
                divId = $("#DivisionSearch").data("kendoDropDownList").value();

                if (letterTypeId == 0)
                {
                    bootbox.alert({ message: $scope.Labels.DocumentTypeMandatory, title: "Info" });
                    return;
                }

                $.ajax({
                    url: insertDeleteHeaderDocTemplateAPI,
                    data: {
                        iEnvId: Env,
                        letterTypeDivLobId: letterTypeDivLobId,
                        letterTypeId: letterTypeId,
                        lobCd: lobCd,
                        divId: divId,
                        sflag: "I"
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if(result == "false")
                        {
                            bootbox.alert({
                                message: $scope.Labels.Record_Duplicate,
                                title: "Error"
                            });
                        }
                    else
                        {
                            var grid = $("#documentHeaderOptsGrid").data("kendoGrid");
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
                id: "doc_type_div_lob_id",
                fields: {
                    doc_type_div_lob_id: { type: "number" },
                    doc_type_id: { type: "number" },
                    doc_type_desc:{type:"string"},
                    division_id: { type: "number" },
                    company_name:{type:"string"},
                    line_of_business_cd: { type: "string" },
                    line_of_business_desc: { type: "string" }

                }
            }
        },
        pageSize: $scope.documentHeaderOptsGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        },
    });

    $scope.documentHeaderOptsGridOptions.dataSource = $scope.documentHeaderOptsSource;
    
    $scope.documentHeaderOptsGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.documentHeaderOptsGridOptions.dataBound = datalength;
    $scope.documentHeaderOptsGridOptions.autobind = true;
    $scope.documentHeaderOptsGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.documentHeaderOptsGridOptions.columns = [
                { field: "doc_type_div_lob_id", title: "doc_type_div_lob_id", template: "#=doc_type_div_lob_id#", hidden: true, menu: false },
                { field: "doc_type_id", title: "doc_type_id", template: "#=doc_type_id#", hidden: true, menu: false },
                { field: "doc_type_desc", title: $scope.Labels.DocumentTitle, template: "#=doc_type_desc#", editor: docTypeDropDownEditor },//, editor: docTypeDropDownEditor
                { field: "division_id", title: "division_id", template: "#=division_id#", hidden: true, menu: false },
                { field: "company_name", title: $scope.Labels.DivisionTitle, template: "#=company_name#", editor: divisionDropDownEditor },//, editor: divisionDropDownEditor,
                { field: "line_of_business_cd", title: "line_of_business_cd", template: "#=line_of_business_cd#", hidden: true, menu: false},//, editor: LOBDropDownEditor
                { field: "line_of_business_desc", title: $scope.Labels.Line_of_Business, template: "#=line_of_business_desc#", editor: LOBDropDownEditor },
                { field: "", title: "", template: " <a href='' class='link' id='doctemplateID' ng-click='goTo(\"#=doc_type_div_lob_id#\"\,\"#=doc_type_id#\"\,\"#=division_id#\"\,\"#=line_of_business_cd#\",\"#=doc_type_desc#\",\"#=company_name#\",\"#=line_of_business_desc#\")'>View Template</a> ", editor: "" },
                { command: [ { name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "", width: "100px" }
    ];

    $scope.documentHeaderOptsGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.documentHeaderOptsGridOptions.cancel = function () {
        preventAction = false;
    };

    function deleteItem(e) {
        if (e)
            e.preventDefault();

        var msg = "";

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        msg = $scope.Labels.DocumentHeaderDeleteConf
        bootbox.dialog({
            message: msg,
            title: "Alert",
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        var letterTypeDivLobId = dataItem.doc_type_div_lob_id,
                        letterTypeId = dataItem.doc_type_id,  
                        lobCd =dataItem.line_of_business_cd,
                        divId= dataItem.division_id;
                       
                        $.ajax({
                            url: insertDeleteHeaderDocTemplateAPI,
                            data: {
                                iEnvId :Env,
                                letterTypeDivLobId:letterTypeDivLobId,
                                letterTypeId :letterTypeId, 
                                lobCd :lobCd,
                                divId: divId,
                                sflag:"D"
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#documentHeaderOptsGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                if (result.responseText.indexOf("REFERENCE constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                                    bootbox.alert({
                                        message: $scope.Labels.DocumentHeaderalreadyinUse,
                                        title: "Error"
                                    });
                                }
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

    $scope.documentHeaderOptsGridOptions.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            e.container.find(" a[id='doctemplateID']").attr('style', 'display:none');
        }
      
    }

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Document Header Export', 'documentHeaderOptsGrid');
        $(".k-grid-edit").css('display', 'none');
    }

    function divisionDropDownEditor(container, options) {
       
        $('<input id="DivisionSearch" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "Division",
                                dataValueField: "DivisionID",
                                serverFiltering: true,
                                dataSource: {
                                    type: "json",
                                    transport: {
                                        read: {
                                            url: getDivisions,
                                            data: {
                                               
                                            iEnvId: Env,
                                            iEmpId: EmployeeId
                                            }
                                        }
                                    },
                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            Division: "All", DivisionID: 0
                                        });
                                    }

                                },
                            })
    }

    function docTypeDropDownEditor(container, options)
    {

        $('<input id="docType"  required validationMessage="Please select a Document Type" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "doc_type_desc",
                                dataValueField: "doc_type_id",
                                serverFiltering: true,
                                dataSource: {
                                    type: "json",
                                    transport: {
                                        read: {
                                            url: getDocTypeForTemplateAPI,
                                            data: {
                                                iEnvId: Env
                                            }
                                        }
                                    },
                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            doc_type_desc: "-Select Doc Type -", doc_type_id: 0
                                        });
                                        $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
                                    }
                                }
                            })
    }


    function LOBDropDownEditor(container, options) {

        $('<input id="LOBCombo" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "LineOfBusinessDesc",
                                dataValueField: "LineOfBusinessCode",
                                serverFiltering: true,
                                dataSource: {
                                    type: "json",
                                    transport: {
                                        read: {
                                            url: getLobCdsHeaderAPI,
                                            data: {
                                                iEnvId: Env
                                            }
                                        }
                                    },
                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            LineOfBusinessDesc: "All", LineOfBusinessCode: ""
                                        });
                                    }
                                }
                            })
    }
   


   
    $scope.goTo = function (doc_type_div_lob_id, doc_type_id, division_id, line_of_business_cd,doctypedesc,companyName,LOBDesc)
    {
      
        var objPhaseTask =
            {
                
                doc_type_div_lob_id: doc_type_div_lob_id,
                doc_type_id: doc_type_id,
                division_id: division_id,
                line_of_business_cd: line_of_business_cd,
                doctypedesc: doctypedesc,
                companyName: companyName,
                LOBDesc: LOBDesc
            }
        
        commonLssService.PanelId = 'DocumentHeaderViewTemplate';
        commonLssService.setLetterFormatState({ obj: objPhaseTask });
        commonLssService.SysName = "View Template";

    }



}]);