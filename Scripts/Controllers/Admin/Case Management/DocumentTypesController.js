lssMvcApp.controllerProvider.register("DocumentTypesCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    commonLssService.setTitle("Document Types");
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;

    //$scope.Labels = GetScreenLocalizationLabels("AdmDocTypes");
    $scope.Labels = commonLssService.getCurrentLabels();
    //Start: Data Source for Version Drop Down
    var versionData = [{ text: 'Type', value: 'T' },
        { text: 'Name', value: 'N' }];
    // End

    //Start: Data Source for Invisible Drop Down 
    var invisibleData = [{ text: 'False', value: 'False' },
        { text: 'True', value: 'True' }];
    // End

    $scope.docTypesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Document Types Export', 'docTypesGrid'));

    $scope.docTypesSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };

                }

            },
            read: function (options) {
                $.ajax({
                    url: getDocTypesAPI,
                    dataType: "json",
                    data: {
                        envId: Env
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        var i = 0;
                        for (i = 0; i < result.length; i++) {
                            result[i].INVISIBLE = result[i].INVISIBLE.toString().charAt(0).toUpperCase() + result[i].INVISIBLE.toString().slice(1);
                            result[i].DocTypeCat.DOC_TYPE_CAT_ID = result[i].DocTypeCat.DOC_TYPE_CAT_ID.toString();
                            result[i].DOC_TYPE_CD = result[i].DOC_TYPE_CD.toString().trim();
                            result[i].sys_generated_sub_folder = result[i].sys_generated_sub_folder.toString().charAt(0).toUpperCase() + result[i].sys_generated_sub_folder.toString().slice(1);
                        }


                        options.success(result);

                    },
                    error: function (result) {
                        console.log(result)
                    }
                });
            },
            create: function (options) {
                preventAction = false;
                docTypeCdC = options.data.DOC_TYPE_CD;
                docTypeDescC = options.data.DOC_TYPE_DESC;
                docTypeCatIDC = parseInt($("#catId").data("kendoDropDownList").value());
                docTypeStatusC = options.data.DOC_TYPE_STATUS;
                docTypeVersionC = $("#version").data("kendoDropDownList").value();
                docTypeInvisibleC = $("#invisible").data("kendoDropDownList").value();
                docTypeSysGenC = $("#sys_generated_sub_folder").data("kendoDropDownList").value();
                if (typeof docTypeStatusC == "undefined" || docTypeStatusC == "") {
                    docTypeStatusC = 0;
                }

                $.ajax({
                    url: insertDocTypeAPI,
                    data: {
                        envId: Env,
                        docTypeCd: docTypeCdC,
                        docTypeDesc: docTypeDescC,
                        docTypeCatID: docTypeCatIDC,
                        docTypeStatus: docTypeStatusC,
                        docTypeVersion: docTypeVersionC,
                        docTypeInvisible: docTypeInvisibleC,
                        docTypeSysGen: docTypeSysGenC,
                    },

                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result == 2) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgDup,
                                title: "Error"
                            });
                        }
                        var grid = $("#docTypesGrid").data("kendoGrid");
                        grid.dataSource.read();

                    },
                    error: function (result) {

                    }
                });
            },
            update: function (options) {
                preventAction = false;
                docTypeIdU = options.data.DOC_TYPE_ID;
                docTypeCdU = options.data.DOC_TYPE_CD;
                docTypeDescU = options.data.DOC_TYPE_DESC;
                docTypeCatIDU = parseInt($("#catId").data("kendoDropDownList").value());
                docTypeStatusU = options.data.DOC_TYPE_STATUS;
                docTypeVersionU = $("#version").data("kendoDropDownList").value();
                docTypeInvisibleU = $("#invisible").data("kendoDropDownList").value();
                docTypeSysGenU = $("#sys_generated_sub_folder").data("kendoDropDownList").value();

                $.ajax({
                    url: updateDocTypeCatAPI,

                    data: {
                        envId: Env,
                        docTypeId: docTypeIdU,
                        docTypeCd: docTypeCdU,
                        docTypeDesc: docTypeDescU,
                        docTypeCatID: docTypeCatIDU,
                        docTypeStatus: docTypeStatusU,
                        docTypeVersion: docTypeVersionU,
                        docTypeInvisible: docTypeInvisibleU,
                        docTypeSysGen: docTypeSysGenU,
                    },
                    async: false,
                    cache: false,
                    success: function (result) {

                        if (result == 1) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgDup,
                                title: "Error"
                            });
                        }
                        var grid = $("#docTypesGrid").data("kendoGrid");
                        grid.dataSource.read();
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    },
                    error: function (result) {

                    }
                });
            }
        },
        schema: {
            model: {
                id: "DOC_TYPE_ID",
                fields: {
                    DOC_TYPE_ID: { type: "number" },
                    DOC_TYPE_DESC: { type: "string", validation: { required: true, required: { message: $scope.Labels.ErrorMsgDocTypeDesc } } },
                    DocTypeCat: {},
                    DOC_TYPE_CD: { type: "string", validation: { required: true, required: { message: $scope.Labels.ErrorMsgDocTypeCd } } },
                    DOC_TYPE_STATUS: { validation: { maxlength: ValidateField } }
                }
            }
        },

        pageSize: $scope.docTypesGridOptions.pageable.pageSize,

        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.docTypesGridOptions.dataSource = $scope.docTypesSource;
    $scope.docTypesGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.docTypesGridOptions.dataBound = datalength;
    $scope.docTypesGridOptions.autobind = true;
    $scope.docTypesGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.docTypesGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.docTypesGridOptions.cancel = function () {
        preventAction = false;
    };

    $scope.docTypesGridOptions.columns = [
               { field: "DOC_TYPE_ID", title: $scope.Labels.LabelType, editor: docTypeIdEditor, attributes: { "class": "textalignright" } },
               { field: "DOC_TYPE_CD", title: $scope.Labels.LabelCode },
               { field: "DOC_TYPE_DESC", title: $scope.Labels.LabelDescription },
               {
                   field: "DocTypeCat.DOC_TYPE_CAT_ID", attributes: { "class": "textalignright" }, title: $scope.Labels.LabelCategory, template: "#=DocTypeCat.DOC_TYPE_CAT_ID#", editor: catIdDropDownEditor
               },
               { field: "DOC_TYPE_STATUS", title: $scope.Labels.LabelStatus, editor: docTypeStatus, attributes: { "class": "textalignright" } },
               { field: "DOC_TYPE_VERSIONING", title: $scope.Labels.LabelVersion, editor: versionDropDownEditor },
               { field: "INVISIBLE", title: $scope.Labels.LabelInvisible, editor: invisibleDropDownEditor },
               {
                   field: "sys_generated_sub_folder", title: $scope.Labels.lblSysgen, editor: SysGenDropDownEditor
               },
               { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "" }
    ];

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Document Types Export', 'docTypesGrid');
    }

    function docTypeStatus(container, options) {
        $('<input type ="string" name="DOC_TYPE_STATUS"  maxlength=4  class="k-input k-textbox"  data-bind="value:' + options.field + '"/>')
          .appendTo(container)
    }


    $scope.docTypesGridOptions.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#docTypeId").val("0");
            $("#catId").data("kendoDropDownList").value(2);
        }
        $('#docTypesGrid').delegate('tr:last .k-invalid', 'focusout', function () {
            //e.container.closest(".k-grid-content").css("overflow", "visible");
            e.container.closest(".k-grid-content").css("padding-bottom", "27px");
        });
    }

    function isNumber(sNum) {
        var nKey = '0123456789';
        for (var i = 0; i < sNum.length; i++) {
            if (nKey.indexOf(sNum.charAt(i)) == -1) {
                return false;
            }
        }
        return true;
    }

    function ValidateField(input) {
        if (input.is("[data-bind='value:DOC_TYPE_STATUS']") && (isNumber(input.val()) == false)) {
            input.attr("data-maxlength-msg", $scope.Labels.ErrorMsgDocTypeSt);
            return false;
        }
        return true;
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.MsgDeleteConf.replace("[DocType]", dataItem.DOC_TYPE_CD),
            title: "Alert",
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        var docTypeIdD = dataItem.DOC_TYPE_ID;
                        $.ajax({
                            url: deleteDocTypeAPI,
                            data: {
                                envId: Env,
                                docTypeId: docTypeIdD

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#docTypesGrid").data("kendoGrid");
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

    function versionDropDownEditor(container, options) {
        var version = options.model.DOC_TYPE_VERSIONING;
        $('<input id="version" name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "text",
                    dataValueField: "value",
                    serverFiltering: true,
                    dataSource: {
                        data: versionData
                    },
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#version').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.value === version;
                            });
                        });
                    }
                });
    }

    function invisibleDropDownEditor(container, options) {
        var invisible = options.model.INVISIBLE;
        $('<input id="invisible" name="' + options.field + '"/>')
                      .appendTo(container)
                          .kendoDropDownList({
                              autoBind: true,
                              dataTextField: "text",
                              dataValueField: "value",
                              serverFiltering: true,
                              dataSource: {
                                  data: invisibleData
                              },
                              dataBound: function (e) {
                                  setTimeout(function () {
                                      $('#invisible').data('kendoDropDownList').select(function (dataItem) {
                                          return dataItem.value === invisible;
                                      });
                                  });
                              }
                          })
    }

    function SysGenDropDownEditor(container, options) {
        var sys_generated_sub_folder = options.model.sys_generated_sub_folder;
        $('<input id="sys_generated_sub_folder" name="' + options.field + '"/>')
                      .appendTo(container)
                          .kendoDropDownList({
                              autoBind: true,
                              dataTextField: "text",
                              dataValueField: "value",
                              serverFiltering: true,
                              dataSource: {
                                  data: invisibleData
                              },
                              dataBound: function (e) {
                                  setTimeout(function () {
                                      $('#sys_generated_sub_folder').data('kendoDropDownList').select(function (dataItem) {
                                          return dataItem.value === sys_generated_sub_folder;
                                      });
                                  });
                              }
                          })
    }

    function catIdDropDownEditor(container, options) {
        var docTypeCatId = parseInt(options.model.DocTypeCat.DOC_TYPE_CAT_ID);
        $('<input id="catId" name="' + options.field + '"/>')
                .appendTo(container)
                    .kendoDropDownList({
                        autoBind: true,
                        dataTextField: "DOC_DESC_ID",
                        dataValueField: "DOC_TYPE_CAT_ID",
                        serverFiltering: true,
                        dataSource: {
                            transport: {
                                read: {
                                    url: getDocTypeCatAPI,
                                    data: {
                                        Envid: Env
                                    }
                                }
                            },
                        },
                        dataBound: function (e) {
                            setTimeout(function () {
                                $('#catId').data('kendoDropDownList').select(function (dataItem) {
                                    return dataItem.DOC_TYPE_CAT_ID === docTypeCatId;
                                });
                            });
                        }
                    });
    }
    function docTypeIdEditor(container, options) {
        $('<input id="docTypeId" style="background-color:aliceblue;" disabled class="k-textbox" name="' + options.field + '"/>')
                       .appendTo(container)
    }


    //$('#mydiv').bind('keypress', function (e) {
    //    debugger
    //    if (e.keyCode == 127 || e.charCode == 127 || e.which == 127) {
    //        var _url = returnAppUrl(true) + "?popup=/Admin/CaseManagement/Partials/_AdminPage";
    //        //window.open(_url, '', 'width=725,height=500,left=100,top=100,location=no,toolbar=no,menubar=no,scrollbars=yes');
    //        showInModalWindow($("#AdmDialog"), "Admin Page", _url, $(window).width() - 400 + "px", $(window).height() - 200 + "px", null, null);
    //        //var dialog = $("#AdmDialog").data("kendoWindow");
    //        //dialog.title("Admin Page");
    //    }
    //});

    //$("#mydivDocTypes").focus();
    document.getElementById("mydivDocTypes").addEventListener("keydown", function (e) {
        if (e.target.id == 'mydivDocTypes' && e.keyCode == 8 && e.ctrlKey) {
            var _url = returnAppUrl(true) + "/Views/Admin/Case Management/Partials/_AdminPage.html?POPUP=true";
            //window.open(_url, '', 'width=725,height=500,left=100,top=100,location=no,toolbar=no,menubar=no,scrollbars=yes');
            commonLssService.showInModalWindow($("#AdmDialog"), $scope.AdmDialog, "Admin Page", _url, $(window).width() - 400 + "px", $(window).height() - 200 + "px", null, null);
            //var dialog = $("#AdmDialog").data("kendoWindow");
            //dialog.title("Admin Page");
        }
    }, true);
}]);
